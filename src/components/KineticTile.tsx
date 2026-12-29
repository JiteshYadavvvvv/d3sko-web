'use client';

import type { PointerEvent, ReactNode } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { TACTILE_SPRING } from '../lib/motion';

interface KineticTileProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function KineticTile({ children, className = '', onClick }: KineticTileProps) {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 260, damping: 32 });
  const smoothY = useSpring(pointerY, { stiffness: 260, damping: 32 });

  const spotlight = useMotionTemplate`radial-gradient(360px circle at ${smoothX}px ${smoothY}px, rgba(244, 244, 240, 0.06), transparent 72%)`;

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set(event.clientX - bounds.left);
    pointerY.set(event.clientY - bounds.top);
  };

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onClick={onClick}
      whileHover={{ y: -3 }}
      whileTap={onClick ? { scale: 0.992 } : undefined}
      transition={TACTILE_SPRING}
      className={`group relative overflow-hidden rounded-2xl border hairline-border bg-[#111111] transition-colors duration-300 hover:border-[#f4f4f0]/28 ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      <motion.div
        aria-hidden="true"
        style={{ background: spotlight }}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <div className="relative z-10 flex h-full flex-col">{children}</div>
    </motion.div>
  );
}
