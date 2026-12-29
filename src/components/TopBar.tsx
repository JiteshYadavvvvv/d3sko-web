'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Command } from 'lucide-react';
import { TACTILE_SPRING, WEIGHTED_SPRING } from '../lib/motion';

interface TopBarProps {
  focusActive: boolean;
  onToggleFocus: () => void;
  onOpenCommand: () => void;
  onResetOverview: () => void;
}

function formatClock(date: Date): string {
  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function TopBar({
  focusActive,
  onToggleFocus,
  onOpenCommand,
  onResetOverview,
}: TopBarProps) {
  const [timeString, setTimeString] = useState<string>(() => formatClock(new Date()));

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeString(formatClock(new Date()));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-40 h-14 border-b hairline-border bg-[#0a0a0a]/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            onClick={onResetOverview}
            whileHover={{ x: 1 }}
            whileTap={{ scale: 0.98 }}
            transition={TACTILE_SPRING}
            className="group flex items-baseline gap-2.5 text-left focus:outline-none"
          >
            <span className="font-display text-lg font-bold tracking-[-0.04em] text-[#f4f4f0] sm:text-xl">
              d3sko
            </span>
            <span className="hidden font-mono text-[10px] tracking-[0.18em] text-[#9b9b94] uppercase sm:inline">
              WS // 01
            </span>
          </motion.button>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <motion.button
            type="button"
            onClick={onToggleFocus}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            transition={TACTILE_SPRING}
            className="flex h-8 items-center gap-2.5 rounded-full border hairline-border bg-[#111111] px-3 font-mono text-[11px] tracking-[0.08em] text-[#f4f4f0] transition-colors hover:border-[#f4f4f0]/30"
          >
            <motion.span
              animate={{
                scale: focusActive ? [1, 1.25, 1] : 1,
                backgroundColor: focusActive ? '#f4f4f0' : '#5e5e58',
              }}
              transition={
                focusActive
                  ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                  : WEIGHTED_SPRING
              }
              className="h-1.5 w-1.5 rounded-full"
            />
            <span className="hidden text-[#9b9b94] md:inline">
              {focusActive ? 'DEEP FOCUS' : 'STANDBY'}
            </span>
            <span className="hidden h-3 w-px bg-[#f4f4f0]/15 md:inline-block" />
            <span className="w-[62px] text-center tabular-nums text-[#f4f4f0]">
              {timeString}
            </span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onOpenCommand}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={TACTILE_SPRING}
            aria-label="Open quick command palette"
            className="flex h-8 items-center gap-2 rounded-full border hairline-border bg-[#111111] px-3 font-mono text-[11px] tracking-[0.08em] text-[#f4f4f0] transition-colors hover:border-[#f4f4f0]/35 hover:bg-[#161616]"
          >
            <Command className="h-3.5 w-3.5 text-[#9b9b94]" />
            <span className="hidden sm:inline">CMD</span>
            <kbd className="rounded border hairline-border bg-[#0a0a0a] px-1.5 py-0.5 text-[10px] leading-none text-[#9b9b94]">
              ⌘K
            </kbd>
          </motion.button>
        </div>
      </div>
    </header>
  );
}
