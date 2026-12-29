'use client';

import {
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { EDITORIAL_EASE, gsap } from '../lib/gsap';
import { TACTILE_SPRING } from '../lib/motion';
import type { TodoItem } from '../types/workspace';

interface PhysicsPlaygroundProps {
  todos: TodoItem[];
  onAddTask: (title: string) => void;
  onToggleTodo: (id: string) => void;
  onOpenTasks: () => void;
}

interface ClusterLayout {
  leftPct: number;
  topPct: number;
  rotate: number;
  scaleClass: string;
}

const CLUSTER_SLOTS: ClusterLayout[] = [
  { leftPct: 7, topPct: 10, rotate: -6, scaleClass: 'text-3xl sm:text-5xl lg:text-6xl' },
  { leftPct: 74, topPct: 8, rotate: 5, scaleClass: 'text-4xl sm:text-6xl lg:text-7xl' },
  { leftPct: 14, topPct: 68, rotate: 4, scaleClass: 'text-3xl sm:text-5xl lg:text-6xl' },
  { leftPct: 70, topPct: 64, rotate: -5, scaleClass: 'text-2xl sm:text-4xl lg:text-5xl' },
  { leftPct: 44, topPct: 10, rotate: -3, scaleClass: 'text-2xl sm:text-4xl lg:text-5xl' },
  { leftPct: 82, topPct: 36, rotate: 7, scaleClass: 'text-2xl sm:text-4xl lg:text-5xl' },
  { leftPct: 5, topPct: 39, rotate: -7, scaleClass: 'text-2xl sm:text-3xl lg:text-4xl' },
  { leftPct: 42, topPct: 74, rotate: 3, scaleClass: 'text-2xl sm:text-4xl lg:text-5xl' },
  { leftPct: 26, topPct: 20, rotate: 6, scaleClass: 'text-xl sm:text-3xl lg:text-4xl' },
  { leftPct: 59, topPct: 22, rotate: -4, scaleClass: 'text-xl sm:text-3xl lg:text-4xl' },
];

interface FloatingWordProps {
  todo: TodoItem;
  slot: ClusterLayout;
  scatterNonce: number;
  arenaRef: React.RefObject<HTMLDivElement | null>;
  pointer: { x: number; y: number; active: boolean };
  onToggle: (id: string) => void;
}

function FloatingWord({
  todo,
  slot,
  scatterNonce,
  arenaRef,
  pointer,
  onToggle,
}: FloatingWordProps) {
  const itemRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const repelX = useMotionValue(0);
  const repelY = useMotionValue(0);
  const smoothX = useSpring(repelX, { stiffness: 180, damping: 20, mass: 0.6 });
  const smoothY = useSpring(repelY, { stiffness: 180, damping: 20, mass: 0.6 });

  useEffect(() => {
    if (!pointer.active || !itemRef.current || !arenaRef.current || draggingRef.current) {
      repelX.set(0);
      repelY.set(0);
      return;
    }

    const arenaRect = arenaRef.current.getBoundingClientRect();
    const itemRect = itemRef.current.getBoundingClientRect();
    const cx = itemRect.left - arenaRect.left + itemRect.width / 2;
    const cy = itemRect.top - arenaRect.top + itemRect.height / 2;

    const dx = cx - pointer.x;
    const dy = cy - pointer.y;
    const dist = Math.hypot(dx, dy);
    const radius = 170;

    if (dist > 0 && dist < radius) {
      const strength = ((radius - dist) / radius) * 34;
      repelX.set((dx / dist) * strength);
      repelY.set((dy / dist) * strength);
    } else {
      repelX.set(0);
      repelY.set(0);
    }
  }, [pointer, arenaRef, repelX, repelY]);

  useEffect(() => {
    const el = itemRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const driftY = (scatterNonce % 2 === 0 ? 1 : -1) * (6 + (todo.title.length % 6));
      gsap.to(el.querySelector('.cluster-bob'), {
        y: driftY,
        rotation: slot.rotate + (todo.title.length % 2 === 0 ? 2.5 : -2.5),
        duration: 2.8 + (todo.title.length % 4) * 0.45,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, itemRef);

    return () => ctx.revert();
  }, [scatterNonce, slot.rotate, todo.title.length]);

  const jitterX = ((scatterNonce * 17 + todo.title.length * 13) % 12) - 6;
  const jitterY = ((scatterNonce * 23 + todo.title.length * 7) % 10) - 5;

  return (
    <motion.div
      ref={itemRef}
      drag
      dragConstraints={arenaRef}
      dragElastic={0.22}
      dragTransition={{ bounceStiffness: 240, bounceDamping: 18 }}
      onDragStart={() => {
        draggingRef.current = true;
      }}
      onDragEnd={() => {
        window.setTimeout(() => {
          draggingRef.current = false;
        }, 120);
      }}
      onTap={() => {
        if (!draggingRef.current) onToggle(todo.id);
      }}
      whileHover={{ scale: 1.07 }}
      whileDrag={{ scale: 1.12, zIndex: 35 }}
      transition={TACTILE_SPRING}
      style={{
        left: `${Math.max(4, Math.min(80, slot.leftPct + jitterX))}%`,
        top: `${Math.max(6, Math.min(78, slot.topPct + jitterY))}%`,
        x: smoothX,
        y: smoothY,
      }}
      className="physics-cluster absolute z-10 cursor-grab select-none active:cursor-grabbing"
    >
      <div
        style={{ transform: `rotate(${slot.rotate}deg)` }}
        className={`cluster-bob font-display font-bold uppercase leading-[0.9] tracking-[-0.045em] text-[#FFFFFF] transition-opacity ${slot.scaleClass} ${
          todo.completed ? 'line-through opacity-40' : 'opacity-95 hover:opacity-100'
        }`}
      >
        {todo.title}
      </div>
    </motion.div>
  );
}

export function PhysicsPlayground({
  todos,
  onAddTask,
  onToggleTodo,
  onOpenTasks,
}: PhysicsPlaygroundProps) {
  const arenaRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState('');
  const [scatterNonce, setScatterNonce] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0, active: false });

  const clusters = useMemo(() => todos.slice(0, 10), [todos]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-prompt-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: EDITORIAL_EASE,
      });

      gsap.from('.physics-cluster', {
        scale: 0.72,
        opacity: 0,
        y: 34,
        duration: 0.8,
        stagger: 0.045,
        ease: EDITORIAL_EASE,
      });
    }, arenaRef);

    return () => ctx.revert();
  }, [scatterNonce]);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    setPointer({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      active: true,
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    onAddTask(cleaned.toUpperCase());
    setDraft('');
    setScatterNonce((n) => n + 1);
  };

  return (
    <section
      ref={arenaRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPointer((prev) => ({ ...prev, active: false }))}
      className="relative mx-auto flex min-h-[clamp(360px,54dvh,640px)] w-full max-w-[1440px] flex-1 items-center justify-center overflow-hidden px-5 py-10 sm:px-8 lg:px-12 xl:px-16 2xl:max-w-[1720px] 2xl:px-24"
    >
      {clusters.map((todo, idx) => (
        <FloatingWord
          key={`${todo.id}-${scatterNonce}`}
          todo={todo}
          slot={CLUSTER_SLOTS[idx % CLUSTER_SLOTS.length]}
          scatterNonce={scatterNonce}
          arenaRef={arenaRef}
          pointer={pointer}
          onToggle={onToggleTodo}
        />
      ))}

      <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        <h1 className="hero-prompt-reveal font-display text-[clamp(2rem,4.5vw,4.25rem)] font-bold uppercase leading-[0.94] tracking-[-0.045em] text-[#FFFFFF]">
          WHAT&apos;S ON YOUR DESK TODAY?
        </h1>

        <form
          onSubmit={handleSubmit}
          className="hero-prompt-reveal pointer-events-auto mt-7 flex w-full max-w-md items-center gap-4 border-b-2 border-[#FFFFFF]/80 pb-2 transition-colors focus-within:border-[#FFFFFF]"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Drop a task tag (e.g. GRAPH THEORY)..."
            className="w-full bg-transparent font-sans text-base font-medium text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 focus:outline-none sm:text-lg"
          />
          <motion.button
            type="submit"
            whileHover={{ x: 2 }}
            whileTap={{ scale: 0.94 }}
            transition={TACTILE_SPRING}
            className="shrink-0 font-display text-sm font-bold tracking-[0.06em] text-[#FFFFFF] uppercase focus:outline-none"
          >
            DROP ↵
          </motion.button>
        </form>

        <div className="hero-prompt-reveal pointer-events-auto mt-4 flex items-center gap-5 font-sans text-xs font-semibold tracking-[0.04em] text-[#000000]/80 uppercase">
          <button
            type="button"
            onClick={() => setScatterNonce((n) => n + 1)}
            className="transition-colors hover:text-[#000000] focus:outline-none"
          >
            Re-scatter
          </button>
          <span className="opacity-40">/</span>
          <button
            type="button"
            onClick={onOpenTasks}
            className="transition-colors hover:text-[#000000] focus:outline-none"
          >
            Open Task Queue ({todos.filter((t) => !t.completed).length})
          </button>
        </div>
      </div>
    </section>
  );
}
