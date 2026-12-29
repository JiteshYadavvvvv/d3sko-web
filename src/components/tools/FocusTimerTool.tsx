'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { gsap } from '../../lib/gsap';
import { TACTILE_SPRING } from '../../lib/motion';

type TimerMode = 'focus' | 'short' | 'long';

const MODES: { id: TimerMode; label: string; seconds: number }[] = [
  { id: 'focus', label: '25m Focus', seconds: 25 * 60 },
  { id: 'short', label: '5m Break', seconds: 5 * 60 },
  { id: 'long', label: '15m Long Break', seconds: 15 * 60 },
];

const SESSIONS_STORAGE_KEY = 'd3sko:focus-sessions:v1';
const RING_RADIUS = 122;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function readSessionCount(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(SESSIONS_STORAGE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeSessionCount(count: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SESSIONS_STORAGE_KEY, String(count));
  } catch {
    return;
  }
}

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function FocusTimerTool() {
  const ringRef = useRef<SVGCircleElement>(null);

  const [mode, setMode] = useState<TimerMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(MODES[0].seconds);
  const [running, setRunning] = useState<boolean>(false);
  const [sessions, setSessions] = useState<number>(readSessionCount);

  const activeDuration = MODES.find((item) => item.id === mode)!.seconds;
  const progress = Math.max(0, Math.min(1, secondsLeft / activeDuration));
  const targetOffset = RING_CIRCUMFERENCE * (1 - progress);

  useEffect(() => {
    if (!running) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setRunning(false);
          if (mode === 'focus') {
            setSessions((count) => {
              const next = count + 1;
              writeSessionCount(next);
              return next;
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [running, mode]);

  useEffect(() => {
    const circle = ringRef.current;
    if (!circle) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      circle.style.strokeDashoffset = String(targetOffset);
      return;
    }

    const ctx = gsap.context(() => {
      gsap.to(circle, {
        strokeDashoffset: targetOffset,
        duration: 0.45,
        ease: 'power2.out',
      });
    }, ringRef);

    return () => ctx.revert();
  }, [targetOffset]);

  const handleSelectMode = (nextMode: TimerMode) => {
    const duration = MODES.find((item) => item.id === nextMode)!.seconds;
    setRunning(false);
    setMode(nextMode);
    setSecondsLeft(duration);
  };

  const handleReset = () => {
    setRunning(false);
    setSecondsLeft(activeDuration);
  };

  const handleClearSessions = () => {
    setSessions(0);
    writeSessionCount(0);
  };

  return (
    <div className="grid grid-cols-1 gap-12 pt-4 lg:grid-cols-12 lg:items-center">
      <div className="flex flex-col items-center justify-center lg:col-span-6">
        <div className="relative flex h-[280px] w-[280px] items-center justify-center sm:h-[320px] sm:w-[320px]">
          <svg
            viewBox="0 0 280 280"
            className="h-full w-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="140"
              cy="140"
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(255, 255, 255, 0.14)"
              strokeWidth="3"
            />
            <circle
              ref={ringRef}
              cx="140"
              cy="140"
              r={RING_RADIUS}
              fill="none"
              stroke="#FF5D00"
              strokeWidth="4"
              strokeLinecap="butt"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={0}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-[clamp(3.25rem,7vw,4.75rem)] font-bold leading-none tracking-[-0.04em] tabular-nums text-[#FFFFFF]">
              {formatTime(secondsLeft)}
            </span>
            <span className="mt-2 font-sans text-xs font-semibold tracking-[0.14em] text-[#FFFFFF]/55 uppercase">
              {running ? 'Running' : secondsLeft === 0 ? 'Complete' : 'Standby'}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-8 lg:col-span-6">
        <div className="border-b border-[#FFFFFF]/20 pb-5">
          <div className="mb-3 font-sans text-xs font-semibold tracking-[0.08em] text-[#FFFFFF]/50 uppercase">
            Cadence
          </div>
          <div className="flex flex-wrap items-center gap-6">
            {MODES.map((item) => {
              const selected = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectMode(item.id)}
                  className={`font-display text-base font-bold uppercase tracking-[-0.02em] transition-colors focus:outline-none sm:text-lg ${
                    selected
                      ? 'text-[#FF5D00] underline decoration-2 underline-offset-8'
                      : 'text-[#FFFFFF]/55 hover:text-[#FFFFFF]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <motion.button
            type="button"
            onClick={() => setRunning((prev) => !prev)}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={TACTILE_SPRING}
            className="h-12 min-w-[132px] bg-[#FF5D00] px-7 font-display text-xs font-bold tracking-[0.1em] text-[#000000] uppercase transition-opacity hover:opacity-90"
          >
            {running ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start'}
          </motion.button>

          <motion.button
            type="button"
            onClick={handleReset}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={TACTILE_SPRING}
            className="h-12 border border-[#FFFFFF]/30 px-6 font-display text-xs font-bold tracking-[0.1em] text-[#FFFFFF] uppercase transition-colors hover:border-[#FFFFFF]"
          >
            Reset
          </motion.button>
        </div>

        <div className="flex items-baseline justify-between border-t border-[#FFFFFF]/20 pt-5">
          <div>
            <div className="font-sans text-xs font-semibold tracking-[0.08em] text-[#FFFFFF]/50 uppercase">
              Completed Focus Sessions
            </div>
            <div className="mt-1 font-display text-3xl font-bold tabular-nums text-[#FFFFFF]">
              {String(sessions).padStart(2, '0')}
            </div>
          </div>

          {sessions > 0 && (
            <button
              type="button"
              onClick={handleClearSessions}
              className="font-sans text-xs font-semibold text-[#FFFFFF]/45 uppercase transition-colors hover:text-[#FFFFFF]"
            >
              Clear Count
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
