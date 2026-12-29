'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getSeededStreakDates } from '../data/mockWorkspace';
import { EDITORIAL_EASE, gsap } from '../lib/gsap';
import { TACTILE_SPRING, WEIGHTED_SPRING } from '../lib/motion';
import type { TodoItem } from '../types/workspace';

interface CalendarStripProps {
  todos: TodoItem[];
  selectedDate: string | null;
  onSelectDate: (isoDate: string | null) => void;
  onToggleTodo: (id: string) => void;
}

interface MonthGridData {
  key: string;
  monthIndex: number;
  label: string;
  year: number;
  leadingBlanks: number;
  days: { day: number; iso: string }[];
}

const YEARS = [2024, 2025, 2026, 2027, 2028];

function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function buildYearMonths(year: number): MonthGridData[] {
  return Array.from({ length: 12 }, (_, month) => {
    const first = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const leadingBlanks = first.getDay();
    const label = first
      .toLocaleDateString('en-US', { month: 'long' })
      .toUpperCase();

    const days = Array.from({ length: daysInMonth }, (_, idx) => {
      const day = idx + 1;
      return { day, iso: toIsoDate(year, month, day) };
    });

    return {
      key: `${year}-${month}`,
      monthIndex: month,
      label,
      year,
      leadingBlanks,
      days,
    };
  });
}

export function CalendarStrip({
  todos,
  selectedDate,
  onSelectDate,
  onToggleTodo,
}: CalendarStripProps) {
  const stripRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const monthRefs = useRef<(HTMLDivElement | null)[]>([]);

  const now = useMemo(() => new Date(), []);
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const todayIso = useMemo(
    () => toIsoDate(now.getFullYear(), now.getMonth(), now.getDate()),
    [now],
  );

  const [selectedYear, setSelectedYear] = useState<number>(() =>
    YEARS.includes(currentYear) ? currentYear : 2026,
  );
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const months = useMemo(() => buildYearMonths(selectedYear), [selectedYear]);

  const streakSet = useMemo(() => {
    const set = new Set<string>(getSeededStreakDates());
    for (const todo of todos) {
      if (todo.completed && todo.dueDate) {
        set.add(todo.dueDate);
      }
    }
    return set;
  }, [todos]);

  const selectedDateTodos = useMemo(() => {
    if (!selectedDate) return [];
    return todos.filter((t) => t.dueDate === selectedDate);
  }, [todos, selectedDate]);

  const updateScrollBounds = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    setCanScrollLeft(track.scrollLeft > 8);
    setCanScrollRight(maxScroll - track.scrollLeft > 8);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const targetIndex = selectedYear === currentYear ? currentMonth : 0;
    const targetEl = monthRefs.current[targetIndex];
    if (targetEl) {
      const targetLeft = Math.max(
        0,
        targetEl.offsetLeft - (track.clientWidth - targetEl.clientWidth) / 2,
      );
      track.scrollTo({ left: targetLeft, behavior: 'auto' });
    }

    const rafId = window.requestAnimationFrame(updateScrollBounds);
    return () => window.cancelAnimationFrame(rafId);
  }, [selectedYear, currentYear, currentMonth, updateScrollBounds]);

  useEffect(() => {
    window.addEventListener('resize', updateScrollBounds);
    return () => window.removeEventListener('resize', updateScrollBounds);
  }, [updateScrollBounds]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.cal-month-col', {
        y: 18,
        opacity: 0,
        duration: 0.7,
        stagger: 0.035,
        ease: EDITORIAL_EASE,
        delay: 0.12,
      });
    }, stripRef);

    return () => ctx.revert();
  }, [selectedYear]);

  const scrollTrackBy = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const step = Math.max(260, track.clientWidth * 0.6);
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const stepYear = (delta: -1 | 1) => {
    const idx = YEARS.indexOf(selectedYear);
    const nextIdx = idx + delta;
    if (nextIdx >= 0 && nextIdx < YEARS.length) {
      setSelectedYear(YEARS[nextIdx]);
    }
  };

  return (
    <section
      ref={stripRef}
      aria-label="Full-year study calendar"
      className="mx-auto w-full max-w-[1440px] px-5 pt-2 pb-10 sm:px-8 sm:pb-12 lg:px-12 xl:px-16 2xl:max-w-[1720px] 2xl:px-24"
    >
      <AnimatePresence initial={false}>
        {selectedDate && (
          <motion.div
            key={selectedDate}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={WEIGHTED_SPRING}
            className="mb-4 flex flex-wrap items-center justify-between gap-4 border-t border-b border-[#000000]/25 py-2.5"
          >
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span className="font-display text-xs font-bold tracking-[0.08em] text-[#000000] uppercase tabular-nums">
                {selectedDate}
              </span>
              {selectedDateTodos.length === 0 ? (
                <span className="font-sans text-xs font-medium text-[#000000]/75">
                  {streakSet.has(selectedDate)
                    ? 'Study streak logged on this day.'
                    : 'No tasks scheduled for this date.'}
                </span>
              ) : (
                <div className="flex flex-wrap items-center gap-4">
                  {selectedDateTodos.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => onToggleTodo(task.id)}
                      className={`font-display text-xs font-bold uppercase transition-opacity focus:outline-none ${
                        task.completed
                          ? 'text-[#000000]/50 line-through'
                          : 'text-[#FFFFFF] hover:opacity-80'
                      }`}
                    >
                      {task.title}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onSelectDate(null)}
              className="font-sans text-xs font-semibold text-[#000000]/75 uppercase hover:text-[#000000] focus:outline-none"
            >
              Clear
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            onClick={() => stepYear(-1)}
            disabled={selectedYear === YEARS[0]}
            whileTap={{ scale: 0.9 }}
            transition={TACTILE_SPRING}
            aria-label="Previous year"
            className="flex h-6 w-6 items-center justify-center text-[#000000] transition-opacity disabled:opacity-25 focus:outline-none"
          >
            <ChevronLeft className="h-4 w-4 stroke-[2]" />
          </motion.button>

          <div className="flex items-center gap-2.5">
            {YEARS.map((yr) => {
              const isSelected = yr === selectedYear;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  className={`font-display text-xs font-bold tabular-nums transition-opacity focus:outline-none ${
                    isSelected
                      ? 'text-[#000000] underline decoration-2 underline-offset-4'
                      : 'text-[#000000]/45 hover:text-[#000000]/80'
                  }`}
                >
                  {yr}
                </button>
              );
            })}
          </div>

          <motion.button
            type="button"
            onClick={() => stepYear(1)}
            disabled={selectedYear === YEARS[YEARS.length - 1]}
            whileTap={{ scale: 0.9 }}
            transition={TACTILE_SPRING}
            aria-label="Next year"
            className="flex h-6 w-6 items-center justify-center text-[#000000] transition-opacity disabled:opacity-25 focus:outline-none"
          >
            <ChevronRight className="h-4 w-4 stroke-[2]" />
          </motion.button>
        </div>

        <div className="font-sans text-[11px] font-semibold tracking-[0.06em] text-[#000000]/70 uppercase">
          JAN — DEC {selectedYear}
        </div>
      </div>

      <div className="relative flex items-center gap-2">
        <motion.button
          type="button"
          onClick={() => scrollTrackBy(-1)}
          disabled={!canScrollLeft}
          whileTap={{ scale: 0.9 }}
          transition={TACTILE_SPRING}
          aria-label="Scroll months left"
          className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#000000]/25 text-[#000000] transition-opacity hover:border-[#000000] disabled:pointer-events-none disabled:opacity-25 focus:outline-none"
        >
          <ChevronLeft className="h-4 w-4 stroke-[2]" />
        </motion.button>

        <div
          ref={trackRef}
          onScroll={updateScrollBounds}
          className="no-scrollbar flex flex-1 gap-7 overflow-x-auto scroll-smooth py-1 lg:gap-8"
        >
          {months.map((month, idx) => (
            <div
              key={month.key}
              ref={(el) => {
                monthRefs.current[idx] = el;
              }}
              className="cal-month-col w-[184px] shrink-0 sm:w-[196px]"
            >
              <div className="mb-2 flex items-baseline justify-between font-display text-[11px] font-bold tracking-[0.08em] text-[#000000] uppercase">
                <span>{month.label}</span>
                <span className="opacity-45 tabular-nums">{month.year}</span>
              </div>

              <div className="grid grid-cols-7 gap-0.5 text-center font-sans text-[10px] font-semibold tabular-nums">
                {Array.from({ length: month.leadingBlanks }).map((_, blankIdx) => (
                  <span key={`blank-${blankIdx}`} className="h-5" />
                ))}

                {month.days.map(({ day, iso }) => {
                  const isToday = iso === todayIso;
                  const isSelected = iso === selectedDate;
                  const hasStreak = streakSet.has(iso);

                  return (
                    <motion.button
                      key={iso}
                      type="button"
                      onClick={() => onSelectDate(isSelected ? null : iso)}
                      whileTap={{ scale: 0.9 }}
                      transition={TACTILE_SPRING}
                      aria-label={iso}
                      className={`flex h-5 w-full items-center justify-center transition-colors focus:outline-none ${
                        isToday
                          ? 'bg-[#000000] font-bold text-[#FFFFFF]'
                          : isSelected
                            ? 'bg-[#FFFFFF] font-bold text-[#000000]'
                            : hasStreak
                              ? 'bg-[#000000]/22 font-semibold text-[#000000] hover:bg-[#000000]/35'
                              : 'text-[#000000]/80 hover:bg-[#000000]/12'
                      }`}
                    >
                      {day}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <motion.button
          type="button"
          onClick={() => scrollTrackBy(1)}
          disabled={!canScrollRight}
          whileTap={{ scale: 0.9 }}
          transition={TACTILE_SPRING}
          aria-label="Scroll months right"
          className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#000000]/25 text-[#000000] transition-opacity hover:border-[#000000] disabled:pointer-events-none disabled:opacity-25 focus:outline-none"
        >
          <ChevronRight className="h-4 w-4 stroke-[2]" />
        </motion.button>
      </div>
    </section>
  );
}
