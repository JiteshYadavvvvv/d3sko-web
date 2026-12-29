'use client';

import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  BookOpen,
  Calendar,
  CheckSquare,
  Clock,
  FileText,
  GraduationCap,
  PlaySquare,
  SlidersHorizontal,
} from 'lucide-react';
import { TACTILE_SPRING } from '../../lib/motion';
import type { ModuleId } from '../../types/workspace';

interface ToolsGridSlideProps {
  onSelectModule: (id: ModuleId) => void;
}

const TOOL_GRID: {
  label: string;
  href: string;
  target: ModuleId;
  Icon: typeof CheckSquare;
}[] = [
  { label: 'Tasks', href: '/todos', target: 'todos', Icon: CheckSquare },
  { label: 'Reminders', href: '/reminders', target: 'reminders', Icon: Bell },
  { label: 'Academics', href: '/academics', target: 'academics', Icon: GraduationCap },
  { label: 'YT Timeline', href: '/yt', target: 'yt-timeline', Icon: PlaySquare },
  { label: 'Notes', href: '/notes', target: 'notes', Icon: BookOpen },
  { label: 'PDFs', href: '/notes', target: 'notes', Icon: FileText },
  { label: 'Timer', href: '/tools', target: 'tools', Icon: Clock },
  { label: 'About', href: '/about', target: 'about', Icon: Calendar },
  { label: 'Tools', href: '/tools', target: 'tools', Icon: SlidersHorizontal },
];

export const ToolsGridSlide = forwardRef<HTMLElement, ToolsGridSlideProps>(
  function ToolsGridSlide({ onSelectModule }, ref) {
    return (
      <section
        ref={ref}
        className="flex min-h-[100dvh] w-full items-center bg-[#C8332B] px-5 pt-28 pb-24 text-[#FFFFFF] sm:px-8 lg:px-12 xl:px-16 2xl:px-24"
      >
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16 2xl:max-w-[1720px]">
          <div className="lg:col-span-6">
            <h2 className="font-display text-[clamp(2.4rem,4.6vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[#FFFFFF]">
              <span className="block overflow-hidden pb-1">
                <span className="slide3-reveal block">A Selection</span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span className="slide3-reveal block">of Tools</span>
              </span>
            </h2>

            <p className="slide3-reveal mt-6 max-w-md font-sans text-base leading-relaxed text-[#FFFFFF]/80 sm:text-lg">
              Nine focused surfaces built to hold daily tasks, notes, and study
              sessions in one place.
            </p>

            <div className="slide3-reveal mt-9">
              <motion.button
                type="button"
                onClick={() => onSelectModule('todos')}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={TACTILE_SPRING}
                className="rounded-full border border-[#FFFFFF] px-7 py-3.5 font-sans text-sm font-semibold tracking-[-0.01em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#C8332B]"
              >
                Open workspace
              </motion.button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="grid grid-cols-3 border-t border-l border-[#FFFFFF]/20">
              {TOOL_GRID.map(({ label, href, target, Icon }) => (
                <motion.a
                  key={label}
                  href={href}
                  onClick={(event) => {
                    event.preventDefault();
                    onSelectModule(target);
                  }}
                  whileHover={{
                    scale: 0.985,
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                  }}
                  whileTap={{ scale: 0.95 }}
                  transition={TACTILE_SPRING}
                  aria-label={label}
                  className="group relative flex aspect-square flex-col items-center justify-center border-r border-b border-[#FFFFFF]/20 bg-[#FFFFFF]/[0.04] p-4 text-[#FFFFFF]/85 transition-colors hover:text-[#FFFFFF] focus:outline-none"
                >
                  <Icon className="h-6 w-6 stroke-[1.5] transition-transform duration-200 group-hover:-translate-y-1.5 sm:h-7 sm:w-7" />
                  <span className="mt-2 font-sans text-xs font-semibold tracking-[0.02em] text-[#FFFFFF] opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100 sm:translate-y-1">
                    {label}
                  </span>
                </motion.a>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  },
);
