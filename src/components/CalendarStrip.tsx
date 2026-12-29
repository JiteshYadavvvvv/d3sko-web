'use client';

import { useEffect, useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
  label: string;
  year: number;
  month: number;
  leadingBlanks: number;
  days: { day: number; iso: string }[];
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function buildRecentMonths(count: number): MonthGridData[] {
  const now = new Date();
  const months: MonthGridData[] = [];

  for (let i = count - 1; i >= 0; i--) {
    const target = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = target.getFullYear();
    const month = target.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const leadingBlanks = target.getDay();
    const label = target
      .toLocaleDateString('en-US', { month: 'short' })
      .toUpperCase();

    const days = Array.from({ length: daysInMonth }, (_, idx) => {
      const day = idx + 1;
      return { day, iso: toIsoDate(year, month, day) };
    });

    months.push({
      key: `${year}-${month}`,
      label,
      year,
      month,
      leadingBlanks,
      days,
    });
  }

  return months;
}

export function CalendarStrip({
  todos,
  selectedDate,
  onSelectDate,
  onToggleTodo,
}: CalendarStripProps) {
  const stripRef = useRef<HTMLElement>(null);

  const todayIso = useMemo(() => {
    const now = new Date();
    return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const months = useMemo(() => buildRecentMonths(5), []);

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

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.cal-month-col', {
        y: 20,
        opacity: 0,
        duration: 0.75,
        stagger: 0.06,
        ease: EDITORIAL_EASE,
        delay: 0.15,
      });
    }, stripRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={stripRef}
      aria-label="Study streak calendar"
      className="mx-auto w-full max-w-[1600px] px-5 pt-2 pb-6 sm:px-8 lg:px-12"
    >
      <AnimatePresence initial={false}>
        {selectedDate && (
          <motion.div
            key={selectedDate}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={WEIGHTED_SPRING}
            className="mb-5 flex flex-wrap items-center justify-between gap-4 border-t border-b border-[#000000]/25 py-3"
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

      <div className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-8">
        {months.map((month) => (
          <div key={month.key} className="cal-month-col">
            <div className="mb-2 flex items-baseline justify-between font-display text-[11px] font-bold tracking-[0.1em] text-[#000000] uppercase">
              <span>{month.label}</span>
              <span className="opacity-45 tabular-nums">{month.year}</span>
            </div>

            <div className="grid grid-cols-7 gap-0.5 text-center font-sans text-[10px] font-semibold tabular-nums">
              {Array.from({ length: month.leadingBlanks }).map((_, idx) => (
                <span key={`blank-${idx}`} className="h-5" />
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
    </section>
  );
}
