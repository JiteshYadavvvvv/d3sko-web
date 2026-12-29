'use client';

import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { Check, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { EDITORIAL_EASE, ScrollTrigger, gsap } from '../lib/gsap';
import { TACTILE_SPRING, WEIGHTED_SPRING } from '../lib/motion';
import type { TodoFilter, TodoItem, TodoPriority } from '../types/workspace';

interface TodosViewProps {
  todos: TodoItem[];
  onTodosChange: (next: TodoItem[]) => void;
}

const FILTERS: { id: TodoFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
  { id: 'high', label: 'High Priority' },
];

const PRIORITIES: { id: TodoPriority; label: string }[] = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Med' },
  { id: 'high', label: 'High' },
];

function todayDateInput(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDueDate(isoDate: string): string {
  if (!isoDate) return 'ANYTIME';
  const today = todayDateInput();
  if (isoDate === today) return 'TODAY';

  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomIso = `${tomorrowDate.getFullYear()}-${String(tomorrowDate.getMonth() + 1).padStart(2, '0')}-${String(tomorrowDate.getDate()).padStart(2, '0')}`;
  if (isoDate === tomIso) return 'TOMORROW';

  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate.toUpperCase();
  return parsed
    .toLocaleDateString('en-US', { month: 'short', day: '2-digit' })
    .toUpperCase();
}

export function TodosView({ todos, onTodosChange }: TodosViewProps) {
  const containerRef = useRef<HTMLElement>(null);

  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TodoPriority>('medium');
  const [dueDate, setDueDate] = useState<string>(todayDateInput);
  const [tag, setTag] = useState('');
  const [filter, setFilter] = useState<TodoFilter>('all');

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.todo-col-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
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

  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((item) => item.completed).length;
    const active = total - completed;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, active, percent };
  }, [todos]);

  const filteredTodos = useMemo(() => {
    switch (filter) {
      case 'active':
        return todos.filter((item) => !item.completed);
      case 'completed':
        return todos.filter((item) => item.completed);
      case 'high':
        return todos.filter((item) => item.priority === 'high');
      default:
        return todos;
    }
  }, [todos, filter]);

  const countForFilter = (id: TodoFilter): number => {
    switch (id) {
      case 'active':
        return stats.active;
      case 'completed':
        return stats.completed;
      case 'high':
        return todos.filter((item) => item.priority === 'high').length;
      default:
        return stats.total;
    }
  };

  const handleAddTodo = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    const previous = todos;
    const optimistic: TodoItem = {
      id: `td-temp-${Date.now()}`,
      title: trimmed,
      priority,
      dueDate,
      tag: tag.trim() || 'DESK',
      completed: false,
      createdAt: new Date().toISOString(),
    };

    onTodosChange([optimistic, ...previous]);
    setTitle('');
    setTag('');

    try {
      const created = await api.todos.create({
        title: trimmed,
        priority,
        dueDate,
        tag,
      });
      onTodosChange([created, ...previous]);
    } catch {
      onTodosChange(previous);
    }
  };

  const handleToggle = async (id: string) => {
    const previous = todos;
    onTodosChange(
      previous.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    );
    try {
      const persisted = await api.todos.toggle(id);
      onTodosChange(persisted);
    } catch {
      onTodosChange(previous);
    }
  };

  const handleDelete = async (id: string) => {
    const previous = todos;
    onTodosChange(previous.filter((item) => item.id !== id));
    try {
      const persisted = await api.todos.remove(id);
      onTodosChange(persisted);
    } catch {
      onTodosChange(previous);
    }
  };

  return (
    <section
      ref={containerRef}
      className="mx-auto w-full max-w-[1440px] px-5 pt-6 pb-16 sm:px-8 lg:px-12 xl:px-16 2xl:max-w-[1600px] 2xl:px-24"
    >
      <div className="todo-col-reveal mb-8 grid grid-cols-1 gap-6 border-b border-[#FFFFFF]/20 pb-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <h1 className="font-display text-[clamp(2.5rem,5vw,4.5rem)] font-bold uppercase leading-[0.88] tracking-[-0.045em] text-[#FFFFFF]">
            TASKS
          </h1>
        </div>

        <div className="lg:col-span-5">
          <div className="mb-2 flex items-baseline justify-between font-sans text-xs font-semibold uppercase text-[#FFFFFF]/75">
            <span>Progress</span>
            <span className="tabular-nums text-[#FFFFFF]">
              {stats.completed} / {stats.total} ({stats.percent}%)
            </span>
          </div>
          <div className="h-[3px] w-full overflow-hidden bg-[#FFFFFF]/15">
            <motion.div
              initial={false}
              animate={{ scaleX: stats.percent / 100 }}
              transition={WEIGHTED_SPRING}
              style={{ transformOrigin: 'left center' }}
              className="h-full w-full bg-[#FF5D00]"
            />
          </div>
        </div>
      </div>

      <form
        onSubmit={handleAddTodo}
        className="todo-col-reveal mb-10 grid grid-cols-1 gap-5 border-b border-[#FFFFFF]/20 pb-6 md:grid-cols-12 md:items-end"
      >
        <div className="md:col-span-5">
          <label className="mb-1 block font-sans text-[11px] font-semibold uppercase tracking-[0.04em] text-[#FFFFFF]/55">
            Task
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Write a task or study goal..."
            className="h-10 w-full border-b border-[#FFFFFF]/30 bg-transparent font-sans text-base font-medium text-[#FFFFFF] placeholder:text-[#FFFFFF]/35 focus:border-[#FF5D00] focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1 block font-sans text-[11px] font-semibold uppercase tracking-[0.04em] text-[#FFFFFF]/55">
            Tag
          </label>
          <input
            type="text"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="CS 341"
            className="h-10 w-full border-b border-[#FFFFFF]/30 bg-transparent font-sans text-sm font-semibold uppercase text-[#FFFFFF] placeholder:text-[#FFFFFF]/35 focus:border-[#FF5D00] focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1 block font-sans text-[11px] font-semibold uppercase tracking-[0.04em] text-[#FFFFFF]/55">
            Due Date
          </label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="h-10 w-full border-b border-[#FFFFFF]/30 bg-transparent font-sans text-sm font-semibold text-[#FFFFFF] [color-scheme:dark] focus:border-[#FF5D00] focus:outline-none"
          />
        </div>

        <div className="flex items-end justify-between gap-4 md:col-span-3">
          <div>
            <span className="mb-1 block font-sans text-[11px] font-semibold uppercase tracking-[0.04em] text-[#FFFFFF]/55">
              Priority
            </span>
            <div className="flex h-10 items-center gap-3">
              {PRIORITIES.map((option) => {
                const selected = priority === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setPriority(option.id)}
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
            whileTap={{ scale: 0.96 }}
            transition={TACTILE_SPRING}
            className="h-10 bg-[#FF5D00] px-5 font-display text-xs font-bold tracking-[0.08em] text-[#000000] uppercase transition-opacity hover:opacity-90"
          >
            Add
          </motion.button>
        </div>
      </form>

      <div className="todo-col-reveal">
        <div className="mb-4 border-b border-[#FFFFFF]/20">
          <LayoutGroup id="todo-filter-tabs">
            <div className="no-scrollbar flex items-center gap-6 overflow-x-auto">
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
                      {tab.label} ({countForFilter(tab.id)})
                    </span>
                    {isActive && (
                      <motion.span
                        layoutId="todo-filter-underline"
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

        <div className="divide-y divide-[#FFFFFF]/15">
          <AnimatePresence mode="popLayout" initial={false}>
            {filteredTodos.length === 0 ? (
              <motion.div
                key="empty-todos"
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={WEIGHTED_SPRING}
                className="py-12 font-sans text-sm font-medium text-[#FFFFFF]/55"
              >
                Nothing in this view yet.
              </motion.div>
            ) : (
              filteredTodos.map((todo) => (
                <motion.div
                  key={todo.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={WEIGHTED_SPRING}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <motion.button
                      type="button"
                      onClick={() => handleToggle(todo.id)}
                      whileTap={{ scale: 0.9 }}
                      transition={TACTILE_SPRING}
                      aria-label={todo.completed ? 'Mark as active' : 'Mark as completed'}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center border transition-colors ${
                        todo.completed
                          ? 'border-[#FF5D00] bg-[#FF5D00] text-[#000000]'
                          : 'border-[#FFFFFF]/50 bg-transparent hover:border-[#FFFFFF]'
                      }`}
                    >
                      <AnimatePresence initial={false}>
                        {todo.completed && (
                          <motion.span
                            key="check"
                            initial={{ scale: 0.4, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.4, opacity: 0 }}
                            transition={TACTILE_SPRING}
                          >
                            <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>

                    <button
                      type="button"
                      onClick={() => handleToggle(todo.id)}
                      className="min-w-0 text-left focus:outline-none"
                    >
                      <span
                        className={`block truncate font-display text-lg font-bold uppercase tracking-[-0.02em] sm:text-xl ${
                          todo.completed
                            ? 'text-[#FFFFFF]/35 line-through'
                            : 'text-[#FFFFFF]'
                        }`}
                      >
                        {todo.title}
                      </span>
                    </button>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-5 pl-9 font-sans text-xs font-semibold uppercase sm:justify-end sm:pl-0">
                    <span className="text-[#FFFFFF]/65">{todo.tag}</span>
                    <span
                      className={
                        todo.priority === 'high'
                          ? 'text-[#FF5D00]'
                          : 'text-[#FFFFFF]/50'
                      }
                    >
                      {todo.priority}
                    </span>
                    <span className="min-w-[70px] text-right tabular-nums text-[#FFFFFF]/80">
                      {formatDueDate(todo.dueDate)}
                    </span>
                    <motion.button
                      type="button"
                      onClick={() => handleDelete(todo.id)}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      transition={TACTILE_SPRING}
                      aria-label={`Delete ${todo.title}`}
                      className="text-[#FFFFFF]/45 transition-colors hover:text-[#FFFFFF]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </motion.button>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
