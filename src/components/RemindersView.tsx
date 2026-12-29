'use client';

import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Bell, Check, Plus, Repeat, RotateCcw, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { EDITORIAL_EASE, ScrollTrigger, gsap } from '../lib/gsap';
import { TACTILE_SPRING, WEIGHTED_SPRING } from '../lib/motion';
import type { ReminderItem, ReminderRepeat } from '../types/workspace';

interface RemindersViewProps {
  reminders: ReminderItem[];
  onRemindersChange: (next: ReminderItem[]) => void;
  onBackOverview: () => void;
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
  onBackOverview,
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
    index: string;
    title: string;
    items: ReminderItem[];
    emptyText: string;
  }[] = [
    {
      id: 'today',
      index: 'A',
      title: 'Today',
      items: grouped.today,
      emptyText: 'No active reminders scheduled for today.',
    },
    {
      id: 'upcoming',
      index: 'B',
      title: 'Upcoming',
      items: grouped.upcoming,
      emptyText: 'No future reminders queued.',
    },
    {
      id: 'past',
      index: 'C',
      title: 'Past / Done',
      items: grouped.pastOrDone,
      emptyText: 'No dismissed or past reminders.',
    },
  ];

  return (
    <section
      ref={containerRef}
      className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-16"
    >
      <div className="reminder-col-reveal mb-8 flex flex-wrap items-center justify-between gap-4 border-b hairline-border pb-5">
        <motion.button
          type="button"
          onClick={onBackOverview}
          whileHover={{ x: -2 }}
          whileTap={{ scale: 0.98 }}
          transition={TACTILE_SPRING}
          className="flex items-center gap-2 rounded-full border hairline-border bg-[#111111] px-3.5 py-1.5 font-mono text-[11px] tracking-[0.1em] text-[#9b9b94] uppercase transition-colors hover:border-[#f4f4f0]/35 hover:text-[#f4f4f0]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Overview</span>
        </motion.button>

        <div className="font-mono text-[11px] tracking-[0.14em] text-[#5e5e58] uppercase">
          ENDPOINT // <span className="text-[#9b9b94]">{api.reminders.endpoint}</span>
        </div>
      </div>

      <div className="reminder-col-reveal mb-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-6">
          <div className="mb-2 font-mono text-[11px] tracking-[0.18em] text-[#5e5e58] uppercase">
            03 // CHRONOLOGICAL TIMELINE
          </div>
          <h1 className="font-display text-[clamp(2.5rem,5.5vw,4.75rem)] leading-[0.94] font-bold tracking-[-0.04em] text-[#f4f4f0]">
            Reminders
          </h1>
        </div>

        <div className="rounded-2xl border hairline-border bg-[#111111] p-4 sm:p-5 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#5e5e58] uppercase">
                <Bell className="h-3 w-3 text-[#f4f4f0]" />
                <span>NEXT UPCOMING COUNTDOWN</span>
              </div>
              <p className="mt-1 truncate text-sm font-medium text-[#f4f4f0]">
                {grouped.nextActive ? grouped.nextActive.title : 'All scheduled reminders cleared'}
              </p>
            </div>
            <div className="shrink-0 rounded-full border hairline-border-strong bg-[#0a0a0a] px-3.5 py-1.5 font-mono text-xs tracking-[0.12em] tabular-nums text-[#f4f4f0] uppercase">
              {grouped.nextActive
                ? formatCountdown(grouped.nextActive.remindAt, nowMs)
                : 'STANDBY'}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="reminder-col-reveal lg:col-span-4">
          <form
            onSubmit={handleAddReminder}
            className="sticky top-28 rounded-2xl border hairline-border bg-[#111111] p-5 sm:p-6"
          >
            <div className="mb-5 border-b hairline-border pb-3">
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#5e5e58] uppercase">
                NEW CHECKPOINT
              </span>
              <h2 className="mt-1 font-display text-xl font-semibold tracking-[-0.02em] text-[#f4f4f0]">
                Schedule Reminder
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#5e5e58] uppercase">
                  Reminder Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Lab 04 code freeze..."
                  className="h-10 w-full rounded-xl border hairline-border bg-[#0a0a0a] px-3.5 text-sm text-[#f4f4f0] placeholder:text-[#5e5e58] focus:border-[#f4f4f0]/40 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#5e5e58] uppercase">
                  Date &amp; Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={remindAt}
                  onChange={(e) => setRemindAt(e.target.value)}
                  className="h-10 w-full rounded-xl border hairline-border bg-[#0a0a0a] px-3.5 font-mono text-xs text-[#f4f4f0] [color-scheme:dark] focus:border-[#f4f4f0]/40 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#5e5e58] uppercase">
                  Repeat Cadence
                </label>
                <div className="grid grid-cols-3 gap-1.5 rounded-xl border hairline-border bg-[#0a0a0a] p-1">
                  {REPEAT_OPTIONS.map((option) => {
                    const selected = repeat === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setRepeat(option.id)}
                        className={`h-8 rounded-lg font-mono text-[10px] tracking-[0.1em] uppercase transition-colors ${
                          selected
                            ? 'bg-[#f4f4f0] font-medium text-[#0a0a0a]'
                            : 'text-[#9b9b94] hover:text-[#f4f4f0]'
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
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                transition={TACTILE_SPRING}
                className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#f4f4f0] font-mono text-[11px] font-medium tracking-[0.12em] text-[#0a0a0a] uppercase transition-opacity hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Reminder</span>
              </motion.button>
            </div>
          </form>
        </div>

        <div className="reminder-col-reveal space-y-8 lg:col-span-8">
          {sections.map((section) => (
            <div key={section.id} className="space-y-3">
              <div className="flex items-center justify-between border-b hairline-border pb-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[10px] tracking-[0.16em] text-[#5e5e58] uppercase">
                    {section.index} //
                  </span>
                  <h2 className="font-display text-lg font-semibold tracking-[-0.02em] text-[#f4f4f0]">
                    {section.title}
                  </h2>
                </div>
                <span className="font-mono text-[10px] tracking-[0.14em] tabular-nums text-[#9b9b94]">
                  {String(section.items.length).padStart(2, '0')}
                </span>
              </div>

              <div className="space-y-2.5">
                <AnimatePresence mode="popLayout" initial={false}>
                  {section.items.length === 0 ? (
                    <motion.div
                      key={`empty-${section.id}`}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={WEIGHTED_SPRING}
                      className="rounded-2xl border border-dashed hairline-border bg-[#111111]/40 px-4 py-6 font-mono text-[11px] tracking-[0.12em] text-[#5e5e58] uppercase"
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
                          exit={{ opacity: 0, scale: 0.98 }}
                          transition={WEIGHTED_SPRING}
                          className="flex flex-col justify-between gap-3 rounded-2xl border hairline-border bg-[#111111] px-4 py-3.5 transition-colors hover:border-[#f4f4f0]/28 sm:flex-row sm:items-center sm:px-5"
                        >
                          <div className="min-w-0">
                            <p
                              className={`truncate text-sm font-medium sm:text-[15px] ${
                                isDone ? 'text-[#5e5e58] line-through' : 'text-[#f4f4f0]'
                              }`}
                            >
                              {item.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.1em] text-[#9b9b94] uppercase">
                              <span className="tabular-nums">
                                {formatReminderStamp(item.remindAt)}
                              </span>
                              {item.repeat !== 'none' && (
                                <span className="inline-flex items-center gap-1 rounded border hairline-border px-1.5 py-0.5 text-[#9b9b94]">
                                  <Repeat className="h-2.5 w-2.5" />
                                  {item.repeat}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            {!isDone && (
                              <span className="rounded-full border hairline-border bg-[#0a0a0a] px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] tabular-nums text-[#9b9b94] uppercase">
                                {formatCountdown(item.remindAt, nowMs)}
                              </span>
                            )}

                            <motion.button
                              type="button"
                              onClick={() => handleToggleDismiss(item.id)}
                              whileHover={{ y: -1 }}
                              whileTap={{ scale: 0.95 }}
                              transition={TACTILE_SPRING}
                              className={`flex h-8 items-center gap-1.5 rounded-full border px-3 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors ${
                                isDone
                                  ? 'hairline-border bg-[#0a0a0a] text-[#9b9b94] hover:border-[#f4f4f0]/35 hover:text-[#f4f4f0]'
                                  : 'border-[#f4f4f0]/30 bg-[#f4f4f0] font-medium text-[#0a0a0a] hover:opacity-90'
                              }`}
                            >
                              {isDone ? (
                                <>
                                  <RotateCcw className="h-3 w-3" />
                                  <span>Restore</span>
                                </>
                              ) : (
                                <>
                                  <Check className="h-3 w-3" />
                                  <span>Dismiss</span>
                                </>
                              )}
                            </motion.button>

                            <motion.button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              whileHover={{ scale: 1.06 }}
                              whileTap={{ scale: 0.92 }}
                              transition={TACTILE_SPRING}
                              aria-label={`Delete ${item.title}`}
                              className="rounded-lg border border-transparent p-1.5 text-[#5e5e58] transition-colors hover:border-[#f4f4f0]/20 hover:text-[#f4f4f0]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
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
