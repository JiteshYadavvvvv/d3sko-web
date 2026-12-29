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
  Flame,
  Github,
  Mail,
  PlaySquare,
  SlidersHorizontal,
  Terminal,
} from 'lucide-react';
import { EDITORIAL_EASE, ScrollTrigger, gsap } from '../lib/gsap';
import { TACTILE_SPRING } from '../lib/motion';
import type { ModuleId } from '../types/workspace';

interface AboutViewProps {
  onSelectModule: (id: ModuleId) => void;
  onHeaderToneChange: (tone: 'black' | 'white') => void;
}

const TOOL_GRID: { label: string; target: ModuleId; Icon: typeof CheckSquare }[] = [
  { label: 'Tasks', target: 'todos', Icon: CheckSquare },
  { label: 'Reminders', target: 'reminders', Icon: Bell },
  { label: 'YT Timeline', target: 'yt-timeline', Icon: PlaySquare },
  { label: 'Notes', target: 'notes', Icon: BookOpen },
  { label: 'PDFs', target: 'notes', Icon: FileText },
  { label: 'Timer', target: 'tools', Icon: Clock },
  { label: 'Calendar', target: 'overview', Icon: Calendar },
  { label: 'Tools', target: 'tools', Icon: SlidersHorizontal },
  { label: 'Focus', target: 'tools', Icon: Flame },
];

export function AboutView({
  onSelectModule,
  onHeaderToneChange,
}: AboutViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const section1Ref = useRef<HTMLElement>(null);
  const section2Ref = useRef<HTMLElement>(null);
  const section3Ref = useRef<HTMLElement>(null);

  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    onHeaderToneChange('black');
    gsap.registerPlugin(ScrollTrigger);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (section1Ref.current) {
        ScrollTrigger.create({
          trigger: section1Ref.current,
          start: 'top 25%',
          end: 'bottom 25%',
          onEnter: () => onHeaderToneChange('black'),
          onEnterBack: () => onHeaderToneChange('black'),
        });
      }

      if (section2Ref.current) {
        ScrollTrigger.create({
          trigger: section2Ref.current,
          start: 'top 25%',
          end: 'bottom 25%',
          onEnter: () => onHeaderToneChange('white'),
          onEnterBack: () => onHeaderToneChange('white'),
        });
      }

      if (section3Ref.current) {
        ScrollTrigger.create({
          trigger: section3Ref.current,
          start: 'top 25%',
          end: 'bottom 25%',
          onEnter: () => onHeaderToneChange('white'),
          onEnterBack: () => onHeaderToneChange('white'),
        });
      }

      if (prefersReduced) return;

      gsap.from('.s1-reveal', {
        yPercent: 100,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: EDITORIAL_EASE,
      });

      gsap.from('.s2-reveal', {
        yPercent: 90,
        opacity: 0,
        duration: 0.85,
        stagger: 0.07,
        ease: EDITORIAL_EASE,
        scrollTrigger: {
          trigger: section2Ref.current,
          start: 'top 76%',
          once: true,
        },
      });

      gsap.from('.s3-reveal', {
        yPercent: 90,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: EDITORIAL_EASE,
        scrollTrigger: {
          trigger: section3Ref.current,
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

  const scrollToToolsSection = () => {
    section2Ref.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div ref={containerRef} className="w-full">
      <section
        ref={section1Ref}
        className="flex min-h-screen w-full items-center bg-[#F7F7F5] px-5 pt-28 pb-20 text-[#111111] sm:px-8 lg:px-12"
      >
        <div className="mx-auto w-full max-w-[1600px]">
          <div className="max-w-3xl">
            <h1 className="font-display text-[clamp(3rem,7.2vw,6.25rem)] font-bold leading-[0.94] tracking-[-0.045em] text-[#111111]">
              <span className="block overflow-hidden pb-1">
                <span className="s1-reveal block">Student, Builder</span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span className="s1-reveal block">&amp; Maker.</span>
              </span>
            </h1>

            <p className="s1-reveal mt-8 max-w-xl font-sans text-lg leading-relaxed text-[#111111]/75 sm:text-xl">
              I build d3sko as a calm, tactile desk for focused study — pairing
              clean typography with everyday tools designed to get out of the
              way.
            </p>

            <div className="s1-reveal mt-10">
              <motion.button
                type="button"
                onClick={scrollToToolsSection}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={TACTILE_SPRING}
                className="rounded-full border border-[#111111] px-7 py-3.5 font-sans text-sm font-semibold tracking-[-0.01em] text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#F7F7F5]"
              >
                See what&apos;s inside
              </motion.button>
            </div>
          </div>
        </div>
      </section>

      <section
        ref={section2Ref}
        className="flex min-h-screen w-full items-center bg-[#C8332B] px-5 py-24 text-[#FFFFFF] sm:px-8 lg:px-12"
      >
        <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <h2 className="font-display text-[clamp(2.6rem,5.5vw,4.75rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[#FFFFFF]">
              <span className="block overflow-hidden pb-1">
                <span className="s2-reveal block">A Selection</span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span className="s2-reveal block">of Tools</span>
              </span>
            </h2>

            <p className="s2-reveal mt-6 max-w-md font-sans text-base leading-relaxed text-[#FFFFFF]/80 sm:text-lg">
              Nine focused surfaces built to hold daily tasks, lecture links,
              notes, and study sessions in one place.
            </p>

            <div className="s2-reveal mt-9">
              <motion.button
                type="button"
                onClick={() => onSelectModule('overview')}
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
        ref={section3Ref}
        className="relative grid min-h-screen w-full grid-cols-1 bg-[#000000] text-[#FFFFFF] lg:h-screen lg:grid-cols-2"
      >
        <div className="flex flex-col justify-between px-5 pt-24 pb-8 sm:px-8 lg:px-12 lg:pt-28 lg:pb-10">
          <div className="my-auto max-w-lg py-10 lg:py-0">
            <h2 className="font-display text-[clamp(2.75rem,5.4vw,4.75rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[#FFFFFF]">
              <span className="block overflow-hidden pb-1">
                <span className="s3-reveal block">Let&apos;s work</span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span className="s3-reveal block">together</span>
              </span>
            </h2>

            <p className="s3-reveal mt-6 max-w-md font-sans text-base leading-relaxed text-[#FFFFFF]/72 sm:text-lg">
              Always happy to talk design, study workflows, or collaborate on
              something new. Drop a line anytime.
            </p>

            <div className="s3-reveal mt-8">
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
              onClick={() => onSelectModule('notes')}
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
