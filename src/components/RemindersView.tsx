'use client';

import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { EDITORIAL_EASE, ScrollTrigger, gsap } from '../lib/gsap';
import { TACTILE_SPRING, WEIGHTED_SPRING } from '../lib/motion';
import type { ReminderItem, ReminderRepeat } from '../types/workspace';

interface RemindersViewProps {
  reminders: ReminderItem[];
  onRemindersChange: (next: ReminderItem[]) => void;
}

const REPEAT_OPTIONS: { id: ReminderRepeat; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
];

function defaultDateTimeLocal(): string {
  const date = new Date(Date.now() + 2 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatCountdown(targetIso: string, nowMs: number): string {
  const diff = new Date(targetIso).getTime() - nowMs;
  if (diff <= 0) return 'DUE NOW';

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  if (days > 0) return `${pad(days)}D ${pad(hours)}H ${pad(minutes)}M`;
  return `${pad(hours)}H ${pad(minutes)}M ${pad(seconds)}S`;
}

function formatReminderStamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date
    .toLocaleString('en-US', {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    .toUpperCase();
}

function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function RemindersView({
  reminders,
  onRemindersChange,
}: RemindersViewProps) {
  const containerRef = useRef<HTMLElement>(null);

  const [title, setTitle] = useState('');
  const [remindAt, setRemindAt] = useState<string>(defaultDateTimeLocal);
  const [repeat, setRepeat] = useState<ReminderRepeat>('none');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.reminder-col-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.09,
        ease: EDITORIAL_EASE,
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 92%',
          once: true,
        },
      });
    }, containerRef);

    const rafId = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, []);

  const grouped = useMemo(() => {
    const nowDate = new Date(nowMs);
    const startOfToday = new Date(
      nowDate.getFullYear(),
      nowDate.getMonth(),
      nowDate.getDate(),
    ).getTime();

    const sorted = [...reminders].sort(
      (a, b) => new Date(a.remindAt).getTime() - new Date(b.remindAt).getTime(),
    );

    const today: ReminderItem[] = [];
    const upcoming: ReminderItem[] = [];
    const pastOrDone: ReminderItem[] = [];

    for (const item of sorted) {
      const target = new Date(item.remindAt);
      const targetMs = target.getTime();

      if (item.dismissed || targetMs < startOfToday) {
        pastOrDone.push(item);
      } else if (isSameLocalDay(target, nowDate)) {
        today.push(item);
      } else {
        upcoming.push(item);
      }
    }

    const nextActive = sorted.find(
      (item) => !item.dismissed && new Date(item.remindAt).getTime() > nowMs,
    );

    return { today, upcoming, pastOrDone, nextActive };
  }, [reminders, nowMs]);

  const handleAddReminder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || !remindAt) return;

    const previous = reminders;
    const optimistic: ReminderItem = {
      id: `rm-temp-${Date.now()}`,
      title: trimmed,
      remindAt: new Date(remindAt).toISOString(),
      repeat,
      dismissed: false,
      createdAt: new Date().toISOString(),
    };

    onRemindersChange([optimistic, ...previous]);
    setTitle('');

    try {
      const created = await api.reminders.create({
        title: trimmed,
        remindAt,
        repeat,
      });
      onRemindersChange([created, ...previous]);
    } catch {
      onRemindersChange(previous);
    }
  };

  const handleToggleDismiss = async (id: string) => {
    const previous = reminders;
    onRemindersChange(
      previous.map((item) =>
        item.id === id ? { ...item, dismissed: !item.dismissed } : item,
      ),
    );
    try {
      const persisted = await api.reminders.toggleDismiss(id);
      onRemindersChange(persisted);
    } catch {
      onRemindersChange(previous);
    }
  };

  const handleDelete = async (id: string) => {
    const previous = reminders;
    onRemindersChange(previous.filter((item) => item.id !== id));
    try {
      const persisted = await api.reminders.remove(id);
      onRemindersChange(persisted);
    } catch {
      onRemindersChange(previous);
    }
  };

  const sections: {
    id: string;
    title: string;
    items: ReminderItem[];
    emptyText: string;
  }[] = [
    {
      id: 'today',
      title: 'Today',
      items: grouped.today,
      emptyText: 'No active reminders today.',
    },
    {
      id: 'upcoming',
      title: 'Upcoming',
      items: grouped.upcoming,
      emptyText: 'Nothing upcoming yet.',
    },
    {
      id: 'past',
      title: 'Past / Done',
      items: grouped.pastOrDone,
      emptyText: 'No past or dismissed reminders.',
    },
  ];

  return (
    <section
      ref={containerRef}
      className="mx-auto w-full max-w-[1440px] px-5 pt-6 pb-16 sm:px-8 lg:px-12 xl:px-16 2xl:max-w-[1600px] 2xl:px-24"
    >
      <div className="reminder-col-reveal mb-10 grid grid-cols-1 gap-6 border-b border-[#FFFFFF]/20 pb-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <h1 className="font-display text-[clamp(2.5rem,5vw,4.5rem)] font-bold uppercase leading-[0.88] tracking-[-0.045em] text-[#FFFFFF]">
            REMINDERS
          </h1>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-3 lg:col-span-5 lg:justify-end">
          <span className="font-sans text-xs font-semibold uppercase text-[#FFFFFF]/65">
            {grouped.nextActive ? grouped.nextActive.title : 'All clear'}
          </span>
          <span className="bg-[#FF5D00] px-3 py-1 font-display text-sm font-bold tracking-[0.06em] tabular-nums text-[#000000] uppercase">
            {grouped.nextActive
              ? formatCountdown(grouped.nextActive.remindAt, nowMs)
              : 'STANDBY'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <form
          onSubmit={handleAddReminder}
          className="reminder-col-reveal space-y-5 lg:col-span-4"
        >
          <h2 className="font-display text-xl font-bold uppercase tracking-[-0.02em] text-[#FFFFFF]">
            New Reminder
          </h2>

          <div>
            <label className="mb-1 block font-sans text-[11px] font-semibold uppercase tracking-[0.04em] text-[#FFFFFF]/55">
              Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Lab 04 submission..."
              className="h-10 w-full border-b border-[#FFFFFF]/30 bg-transparent font-sans text-base font-medium text-[#FFFFFF] placeholder:text-[#FFFFFF]/35 focus:border-[#FF5D00] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-sans text-[11px] font-semibold uppercase tracking-[0.04em] text-[#FFFFFF]/55">
              Date &amp; Time
            </label>
            <input
              type="datetime-local"
              required
              value={remindAt}
              onChange={(e) => setRemindAt(e.target.value)}
              className="h-10 w-full border-b border-[#FFFFFF]/30 bg-transparent font-sans text-sm font-semibold text-[#FFFFFF] [color-scheme:dark] focus:border-[#FF5D00] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block font-sans text-[11px] font-semibold uppercase tracking-[0.04em] text-[#FFFFFF]/55">
              Repeat
            </label>
            <div className="flex items-center gap-5">
              {REPEAT_OPTIONS.map((option) => {
                const selected = repeat === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setRepeat(option.id)}
                    className={`font-sans text-xs font-bold uppercase transition-colors focus:outline-none ${
                      selected
                        ? 'text-[#FF5D00] underline decoration-2 underline-offset-4'
                        : 'text-[#FFFFFF]/55 hover:text-[#FFFFFF]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <motion.button
            type="submit"
            whileHover={{ x: 2 }}
            whileTap={{ scale: 0.97 }}
            transition={TACTILE_SPRING}
            className="h-10 bg-[#FF5D00] px-6 font-display text-xs font-bold tracking-[0.08em] text-[#000000] uppercase transition-opacity hover:opacity-90"
          >
            Schedule
          </motion.button>
        </form>

        <div className="reminder-col-reveal space-y-10 lg:col-span-8">
          {sections.map((section) => (
            <div key={section.id}>
              <div className="mb-2 flex items-baseline justify-between border-b border-[#FFFFFF]/20 pb-2">
                <h2 className="font-display text-lg font-bold uppercase tracking-[-0.02em] text-[#FFFFFF]">
                  {section.title}
                </h2>
                <span className="font-sans text-xs font-bold tabular-nums text-[#FFFFFF]/55">
                  {section.items.length}
                </span>
              </div>

              <div className="divide-y divide-[#FFFFFF]/15">
                <AnimatePresence mode="popLayout" initial={false}>
                  {section.items.length === 0 ? (
                    <motion.div
                      key={`empty-${section.id}`}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={WEIGHTED_SPRING}
                      className="py-5 font-sans text-xs font-medium text-[#FFFFFF]/50"
                    >
                      {section.emptyText}
                    </motion.div>
                  ) : (
                    section.items.map((item) => {
                      const isDone = item.dismissed;
                      return (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -12 }}
                          transition={WEIGHTED_SPRING}
                          className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                        >
                          <div className="min-w-0">
                            <p
                              className={`truncate font-display text-lg font-bold uppercase tracking-[-0.02em] ${
                                isDone
                                  ? 'text-[#FFFFFF]/35 line-through'
                                  : 'text-[#FFFFFF]'
                              }`}
                            >
                              {item.title}
                            </p>
                            <div className="mt-0.5 flex flex-wrap items-center gap-3 font-sans text-xs font-semibold uppercase text-[#FFFFFF]/60">
                              <span className="tabular-nums">
                                {formatReminderStamp(item.remindAt)}
                              </span>
                              {item.repeat !== 'none' && (
                                <span>· {item.repeat}</span>
                              )}
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-4">
                            {!isDone && (
                              <span className="font-sans text-xs font-bold tabular-nums text-[#FF5D00]">
                                {formatCountdown(item.remindAt, nowMs)}
                              </span>
                            )}

                            <motion.button
                              type="button"
                              onClick={() => handleToggleDismiss(item.id)}
                              whileTap={{ scale: 0.94 }}
                              transition={TACTILE_SPRING}
                              className={`px-3 py-1 font-display text-[11px] font-bold uppercase tracking-[0.06em] transition-opacity ${
                                isDone
                                  ? 'border border-[#FFFFFF]/35 text-[#FFFFFF]'
                                  : 'bg-[#FFFFFF] text-[#000000]'
                              }`}
                            >
                              {isDone ? 'Restore' : 'Dismiss'}
                            </motion.button>

                            <motion.button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              transition={TACTILE_SPRING}
                              aria-label={`Delete ${item.title}`}
                              className="text-[#FFFFFF]/45 transition-colors hover:text-[#FFFFFF]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </motion.button>
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
