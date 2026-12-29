'use client';

import { type PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { gsap } from '../lib/gsap';

export function EditorialDeskSculpture() {
  const containerRef = useRef<HTMLDivElement>(null);
  const outerRingRef = useRef<SVGGElement>(null);
  const innerRingRef = useRef<SVGGElement>(null);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothX = useSpring(pointerX, { stiffness: 160, damping: 24, mass: 0.8 });
  const smoothY = useSpring(pointerY, { stiffness: 160, damping: 24, mass: 0.8 });

  const numeralX = useTransform(smoothX, [-1, 1], [-14, 14]);
  const numeralY = useTransform(smoothY, [-1, 1], [-14, 14]);
  const ringX = useTransform(smoothX, [-1, 1], [10, -10]);
  const ringY = useTransform(smoothY, [-1, 1], [10, -10]);

  const dateMeta = useMemo(() => {
    const now = new Date();
    return {
      day: String(now.getDate()).padStart(2, '0'),
      month: now.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
      year: String(now.getFullYear()),
    };
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (outerRingRef.current) {
        gsap.to(outerRingRef.current, {
          rotation: 360,
          transformOrigin: '50% 50%',
          duration: 54,
          repeat: -1,
          ease: 'none',
        });
      }

      if (innerRingRef.current) {
        gsap.to(innerRingRef.current, {
          rotation: -360,
          transformOrigin: '50% 50%',
          duration: 38,
          repeat: -1,
          ease: 'none',
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto flex aspect-square w-full max-w-[480px] items-center justify-center select-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 border border-[#111111]/12"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-px bg-[#111111]/12"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-0 left-0 h-px bg-[#111111]/12"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-12 top-1/4 h-px bg-[#111111]/8"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-12 bottom-1/4 h-px bg-[#111111]/8"
      />

      <motion.svg
        viewBox="0 0 400 400"
        style={{ x: ringX, y: ringY }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <g ref={outerRingRef}>
          <circle
            cx="200"
            cy="200"
            r="166"
            fill="none"
            stroke="rgba(17, 17, 17, 0.18)"
            strokeWidth="1"
            strokeDasharray="2 10"
          />
          <circle
            cx="200"
            cy="34"
            r="2.5"
            fill="rgba(17, 17, 17, 0.35)"
          />
          <circle
            cx="200"
            cy="366"
            r="2.5"
            fill="rgba(17, 17, 17, 0.2)"
          />
        </g>

        <g ref={innerRingRef}>
          <circle
            cx="200"
            cy="200"
            r="122"
            fill="none"
            stroke="rgba(17, 17, 17, 0.14)"
            strokeWidth="1"
          />
          <line
            x1="200"
            y1="72"
            x2="200"
            y2="84"
            stroke="rgba(17, 17, 17, 0.3)"
            strokeWidth="1"
          />
          <line
            x1="200"
            y1="316"
            x2="200"
            y2="328"
            stroke="rgba(17, 17, 17, 0.3)"
            strokeWidth="1"
          />
        </g>
      </motion.svg>

      <motion.div
        style={{ x: numeralX, y: numeralY }}
        className="relative z-10 flex flex-col items-center justify-center text-center"
      >
        <span className="font-display text-[clamp(6.5rem,14vw,11.5rem)] font-medium leading-[0.82] tracking-[-0.06em] text-[#111111]/22 tabular-nums">
          {dateMeta.day}
        </span>
        <span className="mt-3 font-sans text-[11px] font-semibold tracking-[0.28em] text-[#111111]/35 uppercase tabular-nums">
          {dateMeta.month} · {dateMeta.year}
        </span>
      </motion.div>

      <span className="pointer-events-none absolute top-8 left-8 font-sans text-[10px] font-medium tracking-[0.18em] text-[#111111]/25 uppercase">
        01
      </span>
      <span className="pointer-events-none absolute right-8 bottom-8 font-sans text-[10px] font-medium tracking-[0.18em] text-[#111111]/25 uppercase">
        DESK
      </span>
    </div>
  );
}
