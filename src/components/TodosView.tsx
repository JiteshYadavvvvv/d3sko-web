'use client';

import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ArrowLeft, Check, Plus, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { EDITORIAL_EASE, ScrollTrigger, gsap } from '../lib/gsap';
import { TACTILE_SPRING, WEIGHTED_SPRING } from '../lib/motion';
import type { TodoFilter, TodoItem, TodoPriority } from '../types/workspace';

interface TodosViewProps {
  todos: TodoItem[];
  onTodosChange: (next: TodoItem[]) => void;
  onBackOverview: () => void;
}

const FILTERS: { id: TodoFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
  { id: 'high', label: 'High Priority' },
];

const PRIORITIES: { id: TodoPriority; label: string }[] = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
];

function todayDateInput(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatDueDate(isoDate: string): string {
  if (!isoDate) return 'UNSCHEDULED';
  const today = todayDateInput();
  if (isoDate === today) return 'TODAY';

  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  if (isoDate === tomorrowDate.toISOString().slice(0, 10)) return 'TOMORROW';

  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate.toUpperCase();
  return parsed
    .toLocaleDateString('en-US', { month: 'short', day: '2-digit' })
    .toUpperCase();
}

export function TodosView({
  todos,
  onTodosChange,
  onBackOverview,
}: TodosViewProps) {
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
    const high = todos.filter((item) => item.priority === 'high' && !item.completed).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, active, high, percent };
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

    const optimistic: TodoItem = {
      id: `td-temp-${Date.now()}`,
      title: trimmed,
      priority,
      dueDate,
      tag: tag.trim() || 'GENERAL',
      completed: false,
      createdAt: new Date().toISOString(),
    };

    const previous = todos;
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
      className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-16"
    >
      <div className="todo-col-reveal mb-8 flex flex-wrap items-center justify-between gap-4 border-b hairline-border pb-5">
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
          ENDPOINT // <span className="text-[#9b9b94]">{api.todos.endpoint}</span>
        </div>
      </div>

      <div className="todo-col-reveal mb-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <div className="mb-2 font-mono text-[11px] tracking-[0.18em] text-[#5e5e58] uppercase">
            02 // PRIORITY TASK QUEUE
          </div>
          <h1 className="font-display text-[clamp(2.5rem,5.5vw,4.75rem)] leading-[0.94] font-bold tracking-[-0.04em] text-[#f4f4f0]">
            To-Do
          </h1>
        </div>

        <div className="rounded-2xl border hairline-border bg-[#111111] p-4 sm:p-5 lg:col-span-5">
          <div className="mb-3 flex items-baseline justify-between font-mono text-[11px] tracking-[0.14em] uppercase">
            <span className="text-[#9b9b94]">COMPLETION PROGRESS</span>
            <span className="tabular-nums text-[#f4f4f0]">
              {String(stats.completed).padStart(2, '0')} / {String(stats.total).padStart(2, '0')} ({stats.percent}%)
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f4f4f0]/10">
            <motion.div
              initial={false}
              animate={{ scaleX: stats.percent / 100 }}
              transition={WEIGHTED_SPRING}
              style={{ transformOrigin: 'left center' }}
              className="h-full w-full bg-[#f4f4f0]"
            />
          </div>
        </div>
      </div>

      <form
        onSubmit={handleAddTodo}
        className="todo-col-reveal mb-8 rounded-2xl border hairline-border bg-[#111111] p-4 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <label className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#5e5e58] uppercase">
              Task Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Derive Bellman optimality proof..."
              className="h-10 w-full rounded-xl border hairline-border bg-[#0a0a0a] px-3.5 text-sm text-[#f4f4f0] placeholder:text-[#5e5e58] focus:border-[#f4f4f0]/40 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#5e5e58] uppercase">
              Tag
            </label>
            <input
              type="text"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="CS 341"
              className="h-10 w-full rounded-xl border hairline-border bg-[#0a0a0a] px-3 font-mono text-xs text-[#f4f4f0] uppercase placeholder:text-[#5e5e58] focus:border-[#f4f4f0]/40 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#5e5e58] uppercase">
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="h-10 w-full rounded-xl border hairline-border bg-[#0a0a0a] px-3 font-mono text-xs text-[#f4f4f0] [color-scheme:dark] focus:border-[#f4f4f0]/40 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-[#5e5e58] uppercase">
              Priority &amp; Commit
            </label>
            <div className="flex h-10 items-center gap-2">
              <div className="flex h-full flex-1 items-center rounded-xl border hairline-border bg-[#0a0a0a] p-1">
                {PRIORITIES.map((option) => {
                  const selected = priority === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setPriority(option.id)}
                      className={`h-full flex-1 rounded-lg font-mono text-[10px] tracking-[0.08em] uppercase transition-colors ${
                        selected
                          ? 'bg-[#f4f4f0] font-medium text-[#0a0a0a]'
                          : 'text-[#9b9b94] hover:text-[#f4f4f0]'
                      }`}
                    >
                      {option.label[0]}
                    </button>
                  );
                })}
              </div>

              <motion.button
                type="submit"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={TACTILE_SPRING}
                className="flex h-full shrink-0 items-center gap-1.5 rounded-xl bg-[#f4f4f0] px-4 font-mono text-[11px] font-medium tracking-[0.1em] text-[#0a0a0a] uppercase transition-opacity hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </motion.button>
            </div>
          </div>
        </div>
      </form>

      <div className="todo-col-reveal">
        <div className="mb-4 flex items-center justify-between border-b hairline-border">
          <LayoutGroup id="todo-filter-tabs">
            <div className="no-scrollbar flex items-center gap-1 overflow-x-auto sm:gap-2">
              {FILTERS.map((tab) => {
                const isActive = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`relative flex shrink-0 items-center gap-2 px-3 py-3 font-mono text-[11px] tracking-[0.1em] whitespace-nowrap uppercase transition-colors ${
                      isActive ? 'text-[#f4f4f0]' : 'text-[#5e5e58] hover:text-[#9b9b94]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="text-[10px] tabular-nums opacity-70">
                      {String(countForFilter(tab.id)).padStart(2, '0')}
                    </span>
                    {isActive && (
                      <motion.span
                        layoutId="todo-filter-underline"
                        transition={WEIGHTED_SPRING}
                        className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#f4f4f0]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        <div className="space-y-2.5">
          <AnimatePresence mode="popLayout" initial={false}>
            {filteredTodos.length === 0 ? (
              <motion.div
                key="empty-todos"
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={WEIGHTED_SPRING}
                className="rounded-2xl border border-dashed hairline-border bg-[#111111]/60 px-6 py-12 text-center font-mono text-xs tracking-[0.14em] text-[#5e5e58] uppercase"
              >
                No tasks match this filter.
              </motion.div>
            ) : (
              filteredTodos.map((todo) => (
                <motion.div
                  key={todo.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={WEIGHTED_SPRING}
                  className="group flex flex-col justify-between gap-3 rounded-2xl border hairline-border bg-[#111111] px-4 py-3.5 transition-colors hover:border-[#f4f4f0]/28 sm:flex-row sm:items-center sm:px-5"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <motion.button
                      type="button"
                      onClick={() => handleToggle(todo.id)}
                      whileTap={{ scale: 0.9 }}
                      transition={TACTILE_SPRING}
                      aria-label={todo.completed ? 'Mark as active' : 'Mark as completed'}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        todo.completed
                          ? 'border-[#f4f4f0] bg-[#f4f4f0] text-[#0a0a0a]'
                          : 'border-[#f4f4f0]/30 bg-[#0a0a0a] hover:border-[#f4f4f0]'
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
                            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>

                    <button
                      type="button"
                      onClick={() => handleToggle(todo.id)}
                      className="min-w-0 text-left focus:outline-none"
                    >
                      <p
                        className={`truncate text-sm font-medium transition-colors sm:text-[15px] ${
                          todo.completed
                            ? 'text-[#5e5e58] line-through'
                            : 'text-[#f4f4f0]'
                        }`}
                      >
                        {todo.title}
                      </p>
                    </button>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-2.5 pl-8 sm:justify-end sm:pl-0">
                    <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] uppercase">
                      <span className="rounded-md border hairline-border bg-[#0a0a0a] px-2 py-1 text-[#9b9b94]">
                        {todo.tag}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-1 ${
                          todo.priority === 'high'
                            ? 'border-[#f4f4f0]/35 text-[#f4f4f0]'
                            : todo.priority === 'medium'
                              ? 'hairline-border text-[#9b9b94]'
                              : 'hairline-border text-[#5e5e58]'
                        }`}
                      >
                        {todo.priority}
                      </span>
                      <span className="min-w-[68px] text-right tabular-nums text-[#5e5e58]">
                        {formatDueDate(todo.dueDate)}
                      </span>
                    </div>

                    <motion.button
                      type="button"
                      onClick={() => handleDelete(todo.id)}
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.92 }}
                      transition={TACTILE_SPRING}
                      aria-label={`Delete ${todo.title}`}
                      className="rounded-lg border border-transparent p-1.5 text-[#5e5e58] transition-colors hover:border-[#f4f4f0]/20 hover:text-[#f4f4f0]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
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
