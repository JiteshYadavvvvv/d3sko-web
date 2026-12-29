'use client';

import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ArrowUpRight, Check, Play, Trash2, X } from 'lucide-react';
import { api } from '../lib/api';
import { EDITORIAL_EASE, gsap } from '../lib/gsap';
import { TACTILE_SPRING, WEIGHTED_SPRING } from '../lib/motion';
import { parseYouTubeUrl } from '../lib/youtube';
import type { YtFilter, YtQueueItem } from '../types/workspace';

interface YtTimelineViewProps {
  items: YtQueueItem[];
  onItemsChange: (next: YtQueueItem[]) => void;
}

const FILTERS: { id: YtFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'due-soon', label: 'Due Soon' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'completed', label: 'Completed' },
];

function todayInputDate(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getDeadlineStatus(
  item: YtQueueItem,
  nowMs: number,
): { label: string; kind: 'completed' | 'overdue' | 'today' | 'upcoming' } {
  if (item.completed) {
    return { label: 'Completed', kind: 'completed' };
  }

  const targetMs = new Date(item.deadlineAt).getTime();
  const diffMs = targetMs - nowMs;

  if (diffMs <= 0) {
    return { label: 'Overdue', kind: 'overdue' };
  }

  const targetDate = new Date(targetMs);
  const nowDate = new Date(nowMs);
  const sameDay =
    targetDate.getFullYear() === nowDate.getFullYear() &&
    targetDate.getMonth() === nowDate.getMonth() &&
    targetDate.getDate() === nowDate.getDate();

  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (sameDay) {
    if (hours === 0) return { label: `Due today · ${minutes}m`, kind: 'today' };
    return { label: `Due today · ${hours}h ${minutes}m`, kind: 'today' };
  }

  if (days > 0) {
    return { label: `Due in ${days}d ${hours}h`, kind: 'upcoming' };
  }

  return { label: `Due in ${hours}h ${minutes}m`, kind: 'upcoming' };
}

function formatDeadlineDate(iso: string): string {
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

export function YtTimelineView({
  items,
  onItemsChange,
}: YtTimelineViewProps) {
  const containerRef = useRef<HTMLElement>(null);

  const [urlInput, setUrlInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [deadlineDate, setDeadlineDate] = useState<string>(todayInputDate);
  const [deadlineTime, setDeadlineTime] = useState<string>('23:59');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [filter, setFilter] = useState<YtFilter>('all');
  const [activeWatchId, setActiveWatchId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const parsedPreview = useMemo(() => parseYouTubeUrl(urlInput), [urlInput]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.yt-reveal', {
        y: 20,
        opacity: 0,
        duration: 0.75,
        stagger: 0.055,
        ease: EDITORIAL_EASE,
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return new Date(a.deadlineAt).getTime() - new Date(b.deadlineAt).getTime();
    });
  }, [items]);

  const counts = useMemo(() => {
    let dueSoon = 0;
    let overdue = 0;
    let completed = 0;
    for (const item of items) {
      if (item.completed) {
        completed += 1;
      } else if (new Date(item.deadlineAt).getTime() <= nowMs) {
        overdue += 1;
      } else {
        dueSoon += 1;
      }
    }
    return {
      all: items.length,
      'due-soon': dueSoon,
      overdue,
      completed,
    };
  }, [items, nowMs]);

  const filteredItems = useMemo(() => {
    switch (filter) {
      case 'due-soon':
        return sortedItems.filter(
          (item) => !item.completed && new Date(item.deadlineAt).getTime() > nowMs,
        );
      case 'overdue':
        return sortedItems.filter(
          (item) => !item.completed && new Date(item.deadlineAt).getTime() <= nowMs,
        );
      case 'completed':
        return sortedItems.filter((item) => item.completed);
      default:
        return sortedItems;
    }
  }, [sortedItems, filter, nowMs]);

  const handleQueueVideo = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseYouTubeUrl(urlInput);
    if (!parsed) {
      setUrlError('Paste a valid youtube.com, youtu.be, or shorts URL.');
      return;
    }

    const timePart = deadlineTime.trim() || '23:59';
    const deadlineIso = `${deadlineDate || todayInputDate()}T${timePart}:00`;

    setUrlError(null);
    const created = await api.ytQueue.create({
      url: urlInput,
      title: titleInput,
      deadlineAt: deadlineIso,
    });

    onItemsChange([created, ...items]);
    setUrlInput('');
    setTitleInput('');
  };

  const handleToggle = async (id: string) => {
    const previous = items;
    onItemsChange(
      previous.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    );
    try {
      const persisted = await api.ytQueue.toggle(id);
      onItemsChange(persisted);
    } catch {
      onItemsChange(previous);
    }
  };

  const handleDelete = async (id: string) => {
    const previous = items;
    onItemsChange(previous.filter((item) => item.id !== id));
    if (activeWatchId === id) setActiveWatchId(null);
    try {
      const persisted = await api.ytQueue.remove(id);
      onItemsChange(persisted);
    } catch {
      onItemsChange(previous);
    }
  };

  return (
    <section
      ref={containerRef}
      className="mx-auto w-full max-w-[1440px] px-5 pt-6 pb-16 sm:px-8 lg:px-12 xl:px-16 2xl:max-w-[1600px] 2xl:px-24"
    >
      <div className="yt-reveal mb-8 grid grid-cols-1 gap-6 border-b border-[#FFFFFF]/20 pb-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <h1 className="font-display text-[clamp(2.5rem,5vw,4.5rem)] font-bold uppercase leading-[0.88] tracking-[-0.045em] text-[#FFFFFF]">
            YT TIMELINE
          </h1>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-4 lg:col-span-5 lg:justify-end">
          <span className="font-sans text-xs font-semibold uppercase text-[#FFFFFF]/60">
            Deadline Queue
          </span>
          <span className="font-display text-sm font-bold tabular-nums text-[#FF5D00] uppercase">
            {counts['due-soon']} Active · {counts.overdue} Overdue
          </span>
        </div>
      </div>

      <form
        onSubmit={handleQueueVideo}
        className="yt-reveal mb-10 border-b border-[#FFFFFF]/20 pb-6"
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <label className="mb-1 block font-sans text-[11px] font-semibold uppercase tracking-[0.04em] text-[#FFFFFF]/55">
              YouTube URL
            </label>
            <input
              type="text"
              required
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                if (urlError) setUrlError(null);
              }}
              placeholder="youtube.com/watch?v=... or youtu.be/..."
              className="h-10 w-full border-b border-[#FFFFFF]/30 bg-transparent font-sans text-sm font-medium text-[#FFFFFF] placeholder:text-[#FFFFFF]/35 focus:border-[#FF5D00] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label className="mb-1 block font-sans text-[11px] font-semibold uppercase tracking-[0.04em] text-[#FFFFFF]/55">
              Custom Title (Optional)
            </label>
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder="e.g. MIT 18.06 Lecture 20"
              className="h-10 w-full border-b border-[#FFFFFF]/30 bg-transparent font-sans text-sm font-medium text-[#FFFFFF] placeholder:text-[#FFFFFF]/35 focus:border-[#FF5D00] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block font-sans text-[11px] font-semibold uppercase tracking-[0.04em] text-[#FFFFFF]/55">
              Finish Date
            </label>
            <input
              type="date"
              required
              value={deadlineDate}
              onChange={(e) => setDeadlineDate(e.target.value)}
              className="h-10 w-full border-b border-[#FFFFFF]/30 bg-transparent font-sans text-sm font-semibold text-[#FFFFFF] [color-scheme:dark] focus:border-[#FF5D00] focus:outline-none"
            />
          </div>

          <div className="md:col-span-1">
            <label className="mb-1 block font-sans text-[11px] font-semibold uppercase tracking-[0.04em] text-[#FFFFFF]/55">
              Time
            </label>
            <input
              type="time"
              value={deadlineTime}
              onChange={(e) => setDeadlineTime(e.target.value)}
              className="h-10 w-full border-b border-[#FFFFFF]/30 bg-transparent font-sans text-xs font-semibold text-[#FFFFFF] [color-scheme:dark] focus:border-[#FF5D00] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <motion.button
              type="submit"
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.96 }}
              transition={TACTILE_SPRING}
              className="h-10 w-full bg-[#FF5D00] px-4 font-display text-xs font-bold tracking-[0.08em] text-[#000000] uppercase transition-opacity hover:opacity-90"
            >
              Queue Video
            </motion.button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {(urlError || parsedPreview) && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={WEIGHTED_SPRING}
              className="mt-3 flex items-center gap-3"
            >
              {urlError ? (
                <span className="font-sans text-xs font-semibold text-[#FF5D00]">
                  {urlError}
                </span>
              ) : (
                parsedPreview && (
                  <>
                    <img
                      src={parsedPreview.thumbnailUrl}
                      alt=""
                      className="h-8 w-14 object-cover"
                    />
                    <span className="font-sans text-xs font-semibold text-[#FFFFFF]/70">
                      Detected ID: <strong className="text-[#FF5D00]">{parsedPreview.videoId}</strong>
                    </span>
                  </>
                )
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      <div className="yt-reveal mb-4 border-b border-[#FFFFFF]/20">
        <LayoutGroup id="yt-filter-tabs">
          <div className="no-scrollbar flex items-center gap-7 overflow-x-auto">
            {FILTERS.map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`relative shrink-0 pb-3 font-sans text-sm font-semibold whitespace-nowrap transition-colors focus:outline-none ${
                    isActive ? 'text-[#FFFFFF]' : 'text-[#FFFFFF]/45 hover:text-[#FFFFFF]'
                  }`}
                >
                  <span>
                    {tab.label} ({counts[tab.id]})
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="yt-filter-underline"
                      transition={WEIGHTED_SPRING}
                      className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#FF5D00]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      <div className="divide-y divide-[#FFFFFF]/15 border-b border-[#FFFFFF]/15">
        <AnimatePresence mode="popLayout" initial={false}>
          {filteredItems.length === 0 ? (
            <motion.div
              key="yt-empty"
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={WEIGHTED_SPRING}
              className="py-12 font-sans text-sm font-medium text-[#FFFFFF]/55"
            >
              No lectures queued in this filter.
            </motion.div>
          ) : (
            filteredItems.map((item) => {
              const status = getDeadlineStatus(item, nowMs);
              const isWatching = activeWatchId === item.id;

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={WEIGHTED_SPRING}
                  className="py-4 sm:py-5"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div className="flex min-w-0 items-center gap-4">
                      <motion.button
                        type="button"
                        onClick={() => void handleToggle(item.id)}
                        whileTap={{ scale: 0.9 }}
                        transition={TACTILE_SPRING}
                        aria-label={item.completed ? 'Mark unwatched' : 'Mark watched'}
                        className={`flex h-5 w-5 shrink-0 items-center justify-center border transition-colors ${
                          item.completed
                            ? 'border-[#FF5D00] bg-[#FF5D00] text-[#000000]'
                            : 'border-[#FFFFFF]/45 bg-transparent hover:border-[#FFFFFF]'
                        }`}
                      >
                        {item.completed && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
                      </motion.button>

                      <button
                        type="button"
                        onClick={() =>
                          setActiveWatchId(isWatching ? null : item.id)
                        }
                        className="relative h-14 w-24 shrink-0 overflow-hidden bg-[#111111] focus:outline-none sm:h-16 sm:w-28"
                      >
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title}
                          className={`h-full w-full object-cover transition-opacity ${
                            item.completed ? 'opacity-40' : 'opacity-90 hover:opacity-100'
                          }`}
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-[#000000]/30 opacity-0 transition-opacity hover:opacity-100">
                          <Play className="h-4 w-4 fill-[#FFFFFF] text-[#FFFFFF]" />
                        </span>
                      </button>

                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveWatchId(isWatching ? null : item.id)
                          }
                          className="block max-w-full text-left focus:outline-none"
                        >
                          <h2
                            className={`truncate font-display text-base font-bold uppercase tracking-[-0.02em] transition-colors sm:text-lg ${
                              item.completed
                                ? 'text-[#FFFFFF]/40 line-through'
                                : 'text-[#FFFFFF] hover:text-[#FF5D00]'
                            }`}
                          >
                            {item.title}
                          </h2>
                        </button>
                        <div className="mt-1 flex flex-wrap items-center gap-3 font-sans text-xs font-semibold text-[#FFFFFF]/55 uppercase">
                          <span className="tabular-nums">
                            Target · {formatDeadlineDate(item.deadlineAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 pl-9 lg:justify-end lg:pl-0">
                      <span
                        className={`font-sans text-xs font-bold tabular-nums uppercase ${
                          status.kind === 'overdue' || status.kind === 'today'
                            ? 'text-[#FF5D00]'
                            : status.kind === 'completed'
                              ? 'text-[#FFFFFF]/40'
                              : 'text-[#FFFFFF]/80'
                        }`}
                      >
                        {status.label}
                      </span>

                      <div className="flex items-center gap-3">
                        <motion.button
                          type="button"
                          onClick={() =>
                            setActiveWatchId(isWatching ? null : item.id)
                          }
                          whileTap={{ scale: 0.94 }}
                          transition={TACTILE_SPRING}
                          className={`inline-flex items-center gap-1.5 border px-3 py-1 font-display text-[11px] font-bold tracking-[0.06em] uppercase transition-colors ${
                            isWatching
                              ? 'border-[#FF5D00] bg-[#FF5D00] text-[#000000]'
                              : 'border-[#FFFFFF]/25 text-[#FFFFFF] hover:border-[#FFFFFF]'
                          }`}
                        >
                          {isWatching ? (
                            <>
                              <X className="h-3 w-3" />
                              <span>Close</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3 w-3" />
                              <span>Watch</span>
                            </>
                          )}
                        </motion.button>

                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${item.title} on YouTube`}
                          className="inline-flex items-center gap-1 font-display text-[11px] font-bold tracking-[0.06em] text-[#FFFFFF]/65 uppercase transition-colors hover:text-[#FFFFFF]"
                        >
                          <span>YT</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>

                        <motion.button
                          type="button"
                          onClick={() => void handleDelete(item.id)}
                          whileHover={{ scale: 1.08 }}
                          whileTap={{ scale: 0.9 }}
                          transition={TACTILE_SPRING}
                          aria-label={`Delete ${item.title}`}
                          className="text-[#FFFFFF]/45 transition-colors hover:text-[#FFFFFF]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </motion.button>
                      </div>
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {isWatching && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={WEIGHTED_SPRING}
                        className="overflow-hidden"
                      >
                        <div className="mt-5 aspect-video w-full max-w-4xl border border-[#FFFFFF]/20 bg-[#050505]">
                          <iframe
                            src={item.embedUrl}
                            title={item.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="h-full w-full border-0"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
