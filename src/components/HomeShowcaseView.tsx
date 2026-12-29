'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUp,
  Bell,
  BookOpen,
  Calendar,
  CheckSquare,
  Clock,
  FileText,
  Github,
  GraduationCap,
  Mail,
  PlaySquare,
  SlidersHorizontal,
  Terminal,
} from 'lucide-react';
import { EDITORIAL_EASE, ScrollTrigger, gsap } from '../lib/gsap';
import { TACTILE_SPRING } from '../lib/motion';
import type { ModuleId, TodoItem } from '../types/workspace';
import { CalendarStrip } from './CalendarStrip';
import { EditorialDeskSculpture } from './EditorialDeskSculpture';
import { PhysicsPlayground } from './PhysicsPlayground';

interface HomeShowcaseViewProps {
  todos: TodoItem[];
  selectedDate: string | null;
  onAddTask: (title: string) => void;
  onToggleTodo: (id: string) => void;
  onSelectDate: (isoDate: string | null) => void;
  onSelectModule: (id: ModuleId) => void;
  onHeaderToneChange: (tone: 'black' | 'white') => void;
}

const TOOL_GRID: { label: string; target: ModuleId; Icon: typeof CheckSquare }[] = [
  { label: 'Tasks', target: 'todos', Icon: CheckSquare },
  { label: 'Reminders', target: 'reminders', Icon: Bell },
  { label: 'Academics', target: 'academics', Icon: GraduationCap },
  { label: 'YT Timeline', target: 'yt-timeline', Icon: PlaySquare },
  { label: 'Notes', target: 'notes', Icon: BookOpen },
  { label: 'PDFs', target: 'notes', Icon: FileText },
  { label: 'Timer', target: 'tools', Icon: Clock },
  { label: 'Calendar', target: 'overview', Icon: Calendar },
  { label: 'Tools', target: 'tools', Icon: SlidersHorizontal },
];

export function HomeShowcaseView({
  todos,
  selectedDate,
  onAddTask,
  onToggleTodo,
  onSelectDate,
  onSelectModule,
  onHeaderToneChange,
}: HomeShowcaseViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const slide1Ref = useRef<HTMLDivElement>(null);
  const slide2Ref = useRef<HTMLElement>(null);
  const slide3Ref = useRef<HTMLElement>(null);
  const slide4Ref = useRef<HTMLElement>(null);

  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    onHeaderToneChange('black');
    gsap.registerPlugin(ScrollTrigger);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      const bindTone = (el: HTMLElement | null, tone: 'black' | 'white') => {
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 68px',
          end: 'bottom 68px',
          onEnter: () => onHeaderToneChange(tone),
          onEnterBack: () => onHeaderToneChange(tone),
        });
      };

      bindTone(slide1Ref.current, 'black');
      bindTone(slide2Ref.current, 'black');
      bindTone(slide3Ref.current, 'white');
      bindTone(slide4Ref.current, 'white');

      if (prefersReduced) return;

      gsap.from('.slide2-reveal', {
        yPercent: 90,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: EDITORIAL_EASE,
        scrollTrigger: {
          trigger: slide2Ref.current,
          start: 'top 76%',
          once: true,
        },
      });

      gsap.from('.slide3-reveal', {
        yPercent: 90,
        opacity: 0,
        duration: 0.85,
        stagger: 0.07,
        ease: EDITORIAL_EASE,
        scrollTrigger: {
          trigger: slide3Ref.current,
          start: 'top 76%',
          once: true,
        },
      });

      gsap.from('.slide4-reveal', {
        yPercent: 90,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: EDITORIAL_EASE,
        scrollTrigger: {
          trigger: slide4Ref.current,
          start: 'top 76%',
          once: true,
        },
      });
    }, containerRef);

    const rafId = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [onHeaderToneChange]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div ref={containerRef} className="w-full">
      <div
        ref={slide1Ref}
        className="flex min-h-screen w-full flex-col justify-between bg-[#FF5D00] pt-20 pb-8 text-[#000000]"
      >
        <PhysicsPlayground
          todos={todos}
          onAddTask={onAddTask}
          onToggleTodo={onToggleTodo}
          onOpenTasks={() => onSelectModule('todos')}
        />
        <CalendarStrip
          todos={todos}
          selectedDate={selectedDate}
          onSelectDate={onSelectDate}
          onToggleTodo={onToggleTodo}
        />
      </div>

      <section
        ref={slide2Ref}
        className="flex min-h-screen w-full items-center bg-[#F7F7F5] px-5 pt-28 pb-24 text-[#111111] sm:px-8 lg:px-12"
      >
        <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <h2 className="font-display text-[clamp(3rem,6.4vw,5.75rem)] font-bold leading-[0.94] tracking-[-0.045em] text-[#111111]">
              <span className="block overflow-hidden pb-1">
                <span className="slide2-reveal block">Built for</span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span className="slide2-reveal block">Focused Study.</span>
              </span>
            </h2>

            <p className="slide2-reveal mt-8 max-w-xl font-sans text-lg leading-relaxed text-[#111111]/75 sm:text-xl">
              A quiet, high-contrast workspace uniting daily tasks, lecture
              timelines, and notes in one distraction-free desk.
            </p>

            <div className="slide2-reveal mt-10">
              <motion.button
                type="button"
                onClick={() => onSelectModule('about')}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={TACTILE_SPRING}
                className="rounded-full border border-[#111111] px-7 py-3.5 font-sans text-sm font-semibold tracking-[-0.01em] text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#F7F7F5]"
              >
                Discover more about d3sko
              </motion.button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <EditorialDeskSculpture />
          </div>
        </div>
      </section>

      <section
        ref={slide3Ref}
        className="flex min-h-screen w-full items-center bg-[#C8332B] px-5 pt-28 pb-24 text-[#FFFFFF] sm:px-8 lg:px-12"
      >
        <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <h2 className="font-display text-[clamp(2.6rem,5.5vw,4.75rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[#FFFFFF]">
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
              {TOOL_GRID.map(({ label, target, Icon }) => (
                <motion.button
                  key={label}
                  type="button"
                  onClick={() => onSelectModule(target)}
                  whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.12)' }}
                  whileTap={{ scale: 0.97 }}
                  transition={TACTILE_SPRING}
                  aria-label={label}
                  className="flex aspect-square flex-col items-center justify-center gap-2.5 border-r border-b border-[#FFFFFF]/20 bg-[#FFFFFF]/[0.04] p-4 text-[#FFFFFF]/85 transition-colors hover:text-[#FFFFFF] focus:outline-none"
                >
                  <Icon className="h-6 w-6 stroke-[1.5] sm:h-7 sm:w-7" />
                  <span className="font-sans text-xs font-medium tracking-[0.02em] text-[#FFFFFF]/75">
                    {label}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        ref={slide4Ref}
        className="relative grid min-h-screen w-full grid-cols-1 bg-[#000000] text-[#FFFFFF] lg:h-screen lg:grid-cols-2"
      >
        <div className="flex flex-col justify-between px-5 pt-28 pb-8 sm:px-8 lg:px-12 lg:pt-28 lg:pb-10">
          <div className="my-auto max-w-lg py-10 lg:py-0">
            <h2 className="font-display text-[clamp(2.75rem,5.4vw,4.75rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[#FFFFFF]">
              <span className="block overflow-hidden pb-1">
                <span className="slide4-reveal block">Let&apos;s work</span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span className="slide4-reveal block">together</span>
              </span>
            </h2>

            <p className="slide4-reveal mt-6 max-w-md font-sans text-base leading-relaxed text-[#FFFFFF]/72 sm:text-lg">
              Always happy to talk design, study workflows, or collaborate on
              something new.
            </p>

            <div className="slide4-reveal mt-8">
              <motion.a
                href="mailto:hello@d3sko.app"
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.97 }}
                transition={TACTILE_SPRING}
                className="inline-block font-display text-2xl font-bold tracking-[-0.02em] text-[#FF5D00] transition-opacity hover:opacity-90 sm:text-3xl"
              >
                hello@d3sko.app
              </motion.a>
            </div>
          </div>

          <div className="flex items-center gap-1.5 font-sans text-xs font-medium text-[#FFFFFF]/65">
            <span>© d3sko 2026</span>
            <span>|</span>
            <button
              type="button"
              onClick={() => onSelectModule('about')}
              className="transition-colors hover:text-[#FFFFFF] focus:outline-none"
            >
              Privacy
            </button>
          </div>
        </div>

        <div className="relative min-h-[55vh] overflow-hidden bg-[#000000] lg:h-full">
          {!videoFailed ? (
            <video
              src="/videos/d3sko-coffee.mp4"
              poster="/images/d3sko-portrait.jpg"
              autoPlay
              loop
              muted
              playsInline
              onError={() => setVideoFailed(true)}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <img
              src="/images/d3sko-portrait.jpg"
              alt="d3sko builder monochrome portrait"
              className="h-full w-full object-cover object-top"
            />
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,#000000_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#000000] via-transparent to-[#000000]/35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#000000]/55 via-transparent to-[#000000]/80"
          />

          <div className="absolute right-5 bottom-8 z-20 flex items-center gap-4 sm:right-8 lg:right-12 lg:bottom-10">
            {[
              { id: 'todos' as ModuleId, label: 'Tasks', Icon: Terminal },
              { id: 'notes' as ModuleId, label: 'Notes', Icon: BookOpen },
              { id: 'tools' as ModuleId, label: 'Tools', Icon: Github },
              { id: 'reminders' as ModuleId, label: 'Reminders', Icon: Mail },
            ].map(({ id, label, Icon }) => (
              <motion.button
                key={id}
                type="button"
                aria-label={label}
                onClick={() => onSelectModule(id)}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.92 }}
                transition={TACTILE_SPRING}
                className="text-[#FFFFFF]/70 transition-colors hover:text-[#FFFFFF] focus:outline-none"
              >
                <Icon className="h-4 w-4 stroke-[1.75]" />
              </motion.button>
            ))}

            <motion.button
              type="button"
              aria-label="Scroll to top"
              onClick={scrollToTop}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.92 }}
              transition={TACTILE_SPRING}
              className="ml-1 text-[#FFFFFF]/75 transition-colors hover:text-[#FF5D00] focus:outline-none"
            >
              <ArrowUp className="h-4 w-4 stroke-[1.75]" />
            </motion.button>
          </div>
        </div>
      </section>
    </div>
  );
}
