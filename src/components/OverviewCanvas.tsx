'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Clock,
  FileText,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import {
  MOCK_NOTES,
  MOCK_TOOLS,
  MOCK_YT_COURSES,
} from '../data/mockWorkspace';
import { api } from '../lib/api';
import { EDITORIAL_EASE, ScrollTrigger, gsap } from '../lib/gsap';
import { TACTILE_SPRING } from '../lib/motion';
import type { ModuleId, ReminderItem, TodoItem } from '../types/workspace';
import { KineticTile } from './KineticTile';
import { formatCountdown } from './RemindersView';
import { formatDueDate } from './TodosView';

interface OverviewCanvasProps {
  focusActive: boolean;
  todos: TodoItem[];
  reminders: ReminderItem[];
  onToggleTodo: (id: string) => void;
  onSelectModule: (id: ModuleId) => void;
}

export function OverviewCanvas({
  focusActive,
  todos,
  reminders,
  onToggleTodo,
  onSelectModule,
}: OverviewCanvasProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const bentoRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const heroTl = gsap.timeline({ defaults: { ease: EDITORIAL_EASE } });

      heroTl
        .from('.hero-eyebrow', {
          y: 16,
          opacity: 0,
          duration: 0.7,
        })
        .from(
          '.hero-line',
          {
            yPercent: 112,
            duration: 1.05,
            stagger: 0.08,
          },
          '-=0.45',
        )
        .from(
          '.hero-rule',
          {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 0.9,
          },
          '-=0.65',
        )
        .from(
          '.hero-meta-item',
          {
            y: 18,
            opacity: 0,
            duration: 0.75,
            stagger: 0.07,
          },
          '-=0.6',
        );

      if (heroRef.current) {
        gsap.to('.hero-parallax', {
          yPercent: -12,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      if (progressBarRef.current && rootRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: rootRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
            },
          },
        );
      }

      if (bentoRef.current) {
        gsap.from('.bento-reveal', {
          y: 32,
          opacity: 0,
          clipPath: 'inset(6% 0% 0% 0%)',
          duration: 0.9,
          stagger: 0.08,
          ease: EDITORIAL_EASE,
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: bentoRef.current,
            start: 'top 88%',
            once: true,
          },
        });
      }
    }, rootRef);

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, []);

  const pendingCount = todos.filter((item) => !item.completed).length;
  const activeReminders = [...reminders]
    .filter((item) => !item.dismissed)
    .sort((a, b) => new Date(a.remindAt).getTime() - new Date(b.remindAt).getTime())
    .slice(0, 4);

  return (
    <div ref={rootRef} className="relative">
      <div className="pointer-events-none fixed top-[104px] right-0 left-0 z-20 h-px bg-transparent">
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left scale-x-0 bg-[#f4f4f0]/45"
        />
      </div>

      <section
        ref={heroRef}
        className="mx-auto max-w-[1440px] px-4 pt-10 pb-14 sm:px-6 sm:pt-14 sm:pb-20 lg:px-10 lg:pt-20 lg:pb-24"
      >
        <div className="hero-eyebrow mb-6 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] tracking-[0.16em] text-[#9b9b94] uppercase">
          <div className="flex items-center gap-3">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#f4f4f0]" />
            <span>STUDENT PRODUCTIVITY WORKSPACE // STAGE 02</span>
          </div>
          <span className="tabular-nums text-[#5e5e58]">
            API BASE — {api.baseUrl}
          </span>
        </div>

        <h1 className="font-display text-[clamp(3.15rem,9.2vw,8.75rem)] leading-[0.88] font-bold tracking-[-0.045em] text-[#f4f4f0]">
          <span className="block overflow-hidden pb-1">
            <span className="hero-line block">QUIET</span>
          </span>
          <span className="block overflow-hidden pb-1">
            <span className="hero-line block">
              COMMAND{' '}
              <span className="font-serif font-normal italic tracking-[-0.02em] text-[#f4f4f0]/88">
                for
              </span>
            </span>
          </span>
          <span className="block overflow-hidden pb-2">
            <span className="hero-line block">DEEP STUDY.</span>
          </span>
        </h1>

        <div className="hero-rule my-8 h-px w-full bg-[#f4f4f0]/16 sm:my-10" />

        <div className="hero-parallax grid grid-cols-1 gap-8 md:grid-cols-12 md:items-end">
          <p className="hero-meta-item max-w-xl text-base leading-relaxed text-[#9b9b94] sm:text-lg md:col-span-6">
            One high-contrast studio uniting task queues, lecture timelines,
            annotated PDFs, and timed focus blocks — built to hold attention
            without visual noise.
          </p>

          <div className="hero-meta-item grid grid-cols-3 gap-4 border-t hairline-border pt-5 md:col-span-6 md:border-t-0 md:pt-0">
            <div>
              <div className="font-mono text-[10px] tracking-[0.16em] text-[#5e5e58] uppercase">
                OPEN TASKS
              </div>
              <div className="mt-1 font-display text-2xl font-semibold tabular-nums text-[#f4f4f0] sm:text-3xl">
                {String(pendingCount).padStart(2, '0')}
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] tracking-[0.16em] text-[#5e5e58] uppercase">
                ACTIVE ALERTS
              </div>
              <div className="mt-1 font-display text-2xl font-semibold tabular-nums text-[#f4f4f0] sm:text-3xl">
                {String(activeReminders.length).padStart(2, '0')}
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] tracking-[0.16em] text-[#5e5e58] uppercase">
                FOCUS STATE
              </div>
              <div className="mt-1 font-mono text-sm tracking-[0.1em] text-[#f4f4f0] uppercase sm:text-base">
                {focusActive ? 'ACTIVE' : 'READY'}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        ref={bentoRef}
        aria-label="Workspace overview bento grid"
        className="mx-auto max-w-[1440px] px-4 pb-20 sm:px-6 lg:px-10 lg:pb-28"
      >
        <div className="mb-6 flex items-center justify-between border-b hairline-border pb-3">
          <span className="font-mono text-[11px] tracking-[0.16em] text-[#9b9b94] uppercase">
            01 // LIVE SURFACE PREVIEW
          </span>
          <span className="font-mono text-[10px] tracking-[0.16em] text-[#5e5e58] uppercase">
            5 MODULES INDEXED
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="bento-reveal md:col-span-2 lg:col-span-2">
            <KineticTile className="h-full p-5 sm:p-7">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#5e5e58] uppercase">
                    02 // PRIORITY QUEUE
                  </span>
                  <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.02em] text-[#f4f4f0]">
                    To-Do
                  </h2>
                </div>
                <motion.button
                  type="button"
                  onClick={() => onSelectModule('todos')}
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={TACTILE_SPRING}
                  className="flex items-center gap-1.5 rounded-full border hairline-border px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] text-[#9b9b94] uppercase transition-colors hover:border-[#f4f4f0]/35 hover:text-[#f4f4f0]"
                >
                  <span>OPEN</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </motion.button>
              </div>

              <div className="divide-y divide-[#f4f4f0]/10 border-t hairline-border">
                {todos.slice(0, 4).map((todo) => (
                  <button
                    key={todo.id}
                    type="button"
                    onClick={() => onToggleTodo(todo.id)}
                    className="flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors hover:bg-[#f4f4f0]/[0.02]"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                          todo.completed
                            ? 'border-[#f4f4f0] bg-[#f4f4f0] text-[#0a0a0a]'
                            : 'border-[#f4f4f0]/30 bg-transparent'
                        }`}
                      >
                        {todo.completed && <Check className="h-3 w-3 stroke-[2.5]" />}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`truncate text-sm font-medium sm:text-[15px] ${
                            todo.completed
                              ? 'text-[#5e5e58] line-through'
                              : 'text-[#f4f4f0]'
                          }`}
                        >
                          {todo.title}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5 font-mono text-[10px] tracking-[0.1em] uppercase">
                      <span className="hidden rounded border hairline-border px-2 py-0.5 text-[#9b9b94] sm:inline">
                        {todo.tag}
                      </span>
                      <span
                        className={
                          todo.priority === 'high' && !todo.completed
                            ? 'text-[#f4f4f0]'
                            : 'text-[#5e5e58]'
                        }
                      >
                        {formatDueDate(todo.dueDate)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </KineticTile>
          </div>

          <div className="bento-reveal md:col-span-1 lg:col-span-1">
            <KineticTile
              onClick={() => onSelectModule('reminders')}
              className="h-full p-5 sm:p-7"
            >
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#5e5e58] uppercase">
                    03 // CHRONOLOGY
                  </span>
                  <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.02em] text-[#f4f4f0]">
                    Reminders
                  </h2>
                </div>
                <Clock className="h-4 w-4 text-[#5e5e58] transition-colors group-hover:text-[#f4f4f0]" />
              </div>

              <div className="space-y-3 border-t hairline-border pt-4">
                {activeReminders.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-xl border hairline-border bg-[#0a0a0a]/60 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#f4f4f0]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] tracking-[0.1em] text-[#5e5e58] uppercase">
                        {item.repeat !== 'none' ? `${item.repeat} · ` : ''}
                        {new Date(item.remindAt).toLocaleTimeString('en-GB', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] tracking-[0.08em] tabular-nums text-[#9b9b94] uppercase">
                      {formatCountdown(item.remindAt, nowMs)}
                    </span>
                  </div>
                ))}
              </div>
            </KineticTile>
          </div>

          <div className="bento-reveal md:col-span-1 lg:col-span-1">
            <KineticTile
              onClick={() => onSelectModule('yt-timeline')}
              className="h-full p-5 sm:p-7"
            >
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#5e5e58] uppercase">
                    04 // LECTURE ARCS
                  </span>
                  <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.02em] text-[#f4f4f0]">
                    YT Timeline
                  </h2>
                </div>
                <Play className="h-4 w-4 text-[#5e5e58] transition-colors group-hover:text-[#f4f4f0]" />
              </div>

              <div className="space-y-4 border-t hairline-border pt-4">
                {MOCK_YT_COURSES.map((course) => {
                  const pct = Math.round(
                    (course.completedLectures / course.totalLectures) * 100,
                  );
                  return (
                    <div key={course.id} className="space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono text-[10px] tracking-[0.14em] text-[#9b9b94] uppercase">
                          {course.courseCode}
                        </span>
                        <span className="font-mono text-[10px] tabular-nums text-[#5e5e58]">
                          {course.completedLectures}/{course.totalLectures} ({pct}%)
                        </span>
                      </div>
                      <p className="truncate text-sm font-medium text-[#f4f4f0]">
                        {course.title}
                      </p>
                      <div className="h-1 w-full overflow-hidden rounded-full bg-[#f4f4f0]/10">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full bg-[#f4f4f0]"
                        />
                      </div>
                      <div className="flex items-center justify-between font-mono text-[10px] text-[#5e5e58]">
                        <span className="truncate pr-2">{course.nextTopic}</span>
                        <span className="shrink-0 tabular-nums">{course.currentTimestamp}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </KineticTile>
          </div>

          <div className="bento-reveal md:col-span-1 lg:col-span-1">
            <KineticTile
              onClick={() => onSelectModule('notes')}
              className="h-full p-5 sm:p-7"
            >
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#5e5e58] uppercase">
                    05 // ARCHIVE
                  </span>
                  <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.02em] text-[#f4f4f0]">
                    Notes &amp; PDFs
                  </h2>
                </div>
                <FileText className="h-4 w-4 text-[#5e5e58] transition-colors group-hover:text-[#f4f4f0]" />
              </div>

              <div className="divide-y divide-[#f4f4f0]/10 border-t hairline-border">
                {MOCK_NOTES.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs text-[#f4f4f0]">
                        {doc.title}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] tracking-[0.08em] text-[#5e5e58] uppercase">
                        {doc.course} · {doc.pagesOrLines}
                      </p>
                    </div>
                    <span className="shrink-0 rounded border hairline-border px-2 py-0.5 font-mono text-[10px] text-[#9b9b94]">
                      {doc.format}
                    </span>
                  </div>
                ))}
              </div>
            </KineticTile>
          </div>

          <div className="bento-reveal md:col-span-1 lg:col-span-1">
            <KineticTile
              onClick={() => onSelectModule('tools')}
              className="h-full p-5 sm:p-7"
            >
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#5e5e58] uppercase">
                    06 // UTILITIES
                  </span>
                  <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.02em] text-[#f4f4f0]">
                    Student Tools
                  </h2>
                </div>
                <SlidersHorizontal className="h-4 w-4 text-[#5e5e58] transition-colors group-hover:text-[#f4f4f0]" />
              </div>

              <div className="space-y-3 border-t hairline-border pt-4">
                {MOCK_TOOLS.map((tool) => (
                  <div
                    key={tool.id}
                    className="flex items-center justify-between rounded-xl border hairline-border bg-[#0a0a0a]/60 px-3.5 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#f4f4f0]">{tool.name}</p>
                      <p className="mt-0.5 font-mono text-[10px] tracking-[0.12em] text-[#5e5e58] uppercase">
                        {tool.status}
                      </p>
                    </div>
                    <span className="font-display text-lg font-semibold tabular-nums text-[#f4f4f0]">
                      {tool.metric}
                    </span>
                  </div>
                ))}

                <div className="flex items-center justify-between pt-2 font-mono text-[10px] tracking-[0.14em] text-[#9b9b94] uppercase">
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5" />
                    STAGE 02 ACTIVE
                  </span>
                  <span className="flex items-center gap-1 text-[#f4f4f0]">
                    LAUNCH
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </KineticTile>
          </div>
        </div>
      </section>
    </div>
  );
}
