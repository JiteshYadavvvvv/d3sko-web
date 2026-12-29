'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ArrowUp, BookOpen, Github, Mail, Terminal } from 'lucide-react';
import { NAV_MODULES } from '../data/mockWorkspace';
import { EDITORIAL_EASE, ScrollTrigger, gsap } from '../lib/gsap';
import { TACTILE_SPRING, WEIGHTED_SPRING } from '../lib/motion';
import type { ModuleId } from '../types/workspace';

interface AboutViewProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
}

interface EssayChapter {
  index: string;
  title: string;
  body: string;
}

interface LogEntry {
  id: string;
  date: string;
  title: string;
  summary: string;
  body: string;
}

const ESSAY_CHAPTERS: EssayChapter[] = [
  {
    index: '01',
    title: 'Quiet Attention Over Noise',
    body: 'Most student dashboards drown deep study in badges, sidebars, and fake urgency. d3sko strips the workspace down to direct typography, tactile physics, and honest deadlines.',
  },
  {
    index: '02',
    title: 'Local-First Speed, API-Ready',
    body: 'Every task, reminder, syllabus unit, and note persists immediately in browser storage while routing through typed client contracts ready to swap onto d3sko-api.',
  },
  {
    index: '03',
    title: 'Semester Rhythm',
    body: 'From FE Engineering Mathematics-I units to late-night placement sprints, the workspace mirrors how an engineering semester actually moves week to week.',
  },
];

const BLOG_LOGS: LogEntry[] = [
  {
    id: 'log-01',
    date: 'DEC 2026',
    title: 'Building d3sko',
    summary: 'Why a full-bleed orange desk and pitch-black modules beat generic SaaS templates.',
    body: 'Started with one rule: no boxed cards unless an interaction genuinely demands boundaries. GSAP handles entrance choreography and scrubbed scroll framing, while Framer Motion owns every drag, layout shift, and drawer spring.',
  },
  {
    id: 'log-02',
    date: 'NOV 2026',
    title: 'CGPA & Placement Log',
    summary: 'Designing backward from target credits and autonomous unit weightage.',
    body: 'Tracking unit hours alongside remaining credits turns vague semester anxiety into concrete numbers. Knowing the exact SGPA required next term keeps daily task queues grounded.',
  },
  {
    id: 'log-03',
    date: 'OCT 2026',
    title: 'Late-Night UI Notes',
    summary: 'High-contrast ink polarity across orange, warm paper, and pure black.',
    body: 'Different mental modes deserve distinct surfaces: electric orange for rapid morning capture, warm paper for long-form reading and PDFs, and pitch black for uninterrupted late-night execution.',
  },
];

export function AboutView({ activeModule, onSelectModule }: AboutViewProps) {
  const containerRef = useRef<HTMLElement>(null);
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const portraitImgRef = useRef<HTMLImageElement>(null);

  const [activeChapter, setActiveChapter] = useState(0);
  const [expandedLogId, setExpandedLogId] = useState<string | null>('log-01');

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: EDITORIAL_EASE } });

      tl.from('.about-line', {
        yPercent: 105,
        duration: 0.95,
        stagger: 0.08,
      })
        .from(
          '.about-copy',
          {
            y: 22,
            opacity: 0,
            duration: 0.8,
            stagger: 0.08,
          },
          '-=0.55',
        )
        .fromTo(
          portraitWrapRef.current,
          { clipPath: 'inset(0 0 0 100%)' },
          {
            clipPath: 'inset(0 0 0 0%)',
            duration: 1.05,
          },
          0.1,
        );

      if (progressBarRef.current && scrollTrackRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: scrollTrackRef.current,
              start: 'top 65%',
              end: 'bottom 80%',
              scrub: true,
            },
          },
        );
      }

      if (portraitImgRef.current && containerRef.current) {
        gsap.fromTo(
          portraitImgRef.current,
          { yPercent: -5, scale: 1.08 },
          {
            yPercent: 5,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: containerRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
            },
          },
        );
      }

      if (portraitWrapRef.current && scrollTrackRef.current) {
        gsap.fromTo(
          portraitWrapRef.current,
          { clipPath: 'inset(0% 0% 0% 0%)' },
          {
            clipPath: 'inset(3% 3% 3% 3%)',
            ease: 'none',
            scrollTrigger: {
              trigger: scrollTrackRef.current,
              start: 'top 70%',
              end: 'bottom bottom',
              scrub: true,
            },
          },
        );
      }

      const chapterEls = gsap.utils.toArray<HTMLElement>('.about-chapter');
      chapterEls.forEach((el, idx) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 60%',
          end: 'bottom 40%',
          onEnter: () => setActiveChapter(idx),
          onEnterBack: () => setActiveChapter(idx),
        });
      });
    }, containerRef);

    const rafId = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, []);

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const socialIcons: { id: ModuleId; label: string; Icon: typeof Github }[] = [
    { id: 'todos', label: 'Tasks', Icon: Terminal },
    { id: 'academics', label: 'Academics', Icon: BookOpen },
    { id: 'tools', label: 'Tools', Icon: Github },
    { id: 'reminders', label: 'Reminders', Icon: Mail },
  ];

  const currentChapter = ESSAY_CHAPTERS[activeChapter] ?? ESSAY_CHAPTERS[0];

  return (
    <section
      ref={containerRef}
      className="relative grid min-h-screen w-full grid-cols-1 bg-[#000000] text-[#FFFFFF] lg:grid-cols-2"
    >
      <div className="flex flex-col justify-between px-5 py-5 sm:px-8 sm:py-6 lg:px-12 lg:py-7">
        <div>
          <motion.button
            type="button"
            onClick={() => onSelectModule('overview')}
            whileHover={{ x: 2 }}
            whileTap={{ scale: 0.97 }}
            transition={TACTILE_SPRING}
            className="font-display text-2xl font-bold tracking-[-0.045em] text-[#FFFFFF] focus:outline-none sm:text-[28px]"
          >
            d3sko
          </motion.button>
        </div>

        <div className="my-16 max-w-xl lg:my-24">
          <h1 className="font-display text-[clamp(2.85rem,5.6vw,5.15rem)] font-bold leading-[0.94] tracking-[-0.04em] text-[#FFFFFF]">
            <span className="block overflow-hidden pb-1">
              <span className="about-line block">Let&apos;s work</span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span className="about-line block">together</span>
            </span>
          </h1>

          <p className="about-copy mt-7 max-w-md font-sans text-base leading-relaxed text-[#FFFFFF]/72 sm:text-lg">
            Built by a student for focused semesters — combining tasks,
            chronological reminders, AIT Pune syllabus tracking, notes, and
            daily tools without clutter.
          </p>

          <div className="about-copy mt-8">
            <motion.a
              href="mailto:hello@d3sko.app"
              whileHover={{ x: 5 }}
              whileTap={{ scale: 0.97 }}
              transition={TACTILE_SPRING}
              className="inline-block font-display text-2xl font-bold tracking-[-0.02em] text-[#FF5D00] transition-opacity hover:opacity-90 sm:text-3xl"
            >
              hello@d3sko.app
            </motion.a>
          </div>
        </div>

        <div ref={scrollTrackRef} className="relative pl-6 sm:pl-8">
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-0 w-px bg-[#FFFFFF]/15"
          >
            <div
              ref={progressBarRef}
              className="h-full w-full origin-top scale-y-0 bg-[#FF5D00]"
            />
          </div>

          <div className="space-y-14 border-t border-[#FFFFFF]/15 pt-10">
            {ESSAY_CHAPTERS.map((chapter, idx) => {
              const isCurrent = activeChapter === idx;
              return (
                <article
                  key={chapter.index}
                  className={`about-chapter transition-opacity duration-300 ${
                    isCurrent ? 'opacity-100' : 'opacity-55'
                  }`}
                >
                  <div className="font-sans text-xs font-bold tracking-[0.14em] text-[#FF5D00] uppercase">
                    {chapter.index} // Chapter
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-[#FFFFFF] sm:text-3xl">
                    {chapter.title}
                  </h2>
                  <p className="mt-3 max-w-lg font-sans text-sm leading-relaxed text-[#FFFFFF]/75 sm:text-base">
                    {chapter.body}
                  </p>
                </article>
              );
            })}
          </div>

          <div className="mt-16 border-t border-[#FFFFFF]/20 pt-10">
            <div className="mb-4 font-sans text-xs font-bold tracking-[0.14em] text-[#FFFFFF]/50 uppercase">
              Build Logs &amp; Essays
            </div>

            <div className="divide-y divide-[#FFFFFF]/15 border-t border-b border-[#FFFFFF]/15">
              {BLOG_LOGS.map((entry) => {
                const isOpen = expandedLogId === entry.id;
                return (
                  <div key={entry.id} className="py-4">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedLogId(isOpen ? null : entry.id)
                      }
                      className="flex w-full items-baseline justify-between gap-4 text-left focus:outline-none"
                    >
                      <span className="font-display text-lg font-bold tracking-[-0.02em] text-[#FFFFFF] transition-colors hover:text-[#FF5D00] sm:text-xl">
                        {entry.title}
                      </span>
                      <span className="shrink-0 font-sans text-xs font-semibold tabular-nums text-[#FFFFFF]/50 uppercase">
                        {entry.date} · {isOpen ? '−' : '+'}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={WEIGHTED_SPRING}
                          className="overflow-hidden"
                        >
                          <p className="pt-3 font-sans text-sm font-semibold text-[#FF5D00]">
                            {entry.summary}
                          </p>
                          <p className="mt-2 max-w-lg pb-1 font-sans text-sm leading-relaxed text-[#FFFFFF]/75">
                            {entry.body}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 pt-6">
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

          <div className="flex items-center gap-4">
            {socialIcons.map(({ id, label, Icon }) => (
              <motion.button
                key={id}
                type="button"
                aria-label={label}
                onClick={() => onSelectModule(id)}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.92 }}
                transition={TACTILE_SPRING}
                className="text-[#FFFFFF]/65 transition-colors hover:text-[#FFFFFF] focus:outline-none"
              >
                <Icon className="h-4 w-4 stroke-[1.75]" />
              </motion.button>
            ))}

            <motion.button
              type="button"
              aria-label="Scroll to top"
              onClick={handleScrollTop}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.92 }}
              transition={TACTILE_SPRING}
              className="ml-1 text-[#FFFFFF]/70 transition-colors hover:text-[#FF5D00] focus:outline-none"
            >
              <ArrowUp className="h-4 w-4 stroke-[1.75]" />
            </motion.button>
          </div>
        </div>
      </div>

      <div className="relative min-h-[60vh] overflow-hidden bg-[#000000] lg:sticky lg:top-0 lg:h-screen">
        <nav
          aria-label="Primary navigation"
          className="relative z-20 flex justify-end px-5 py-5 sm:px-8 sm:py-6 lg:px-12 lg:py-7"
        >
          <LayoutGroup id="about-plain-nav">
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:gap-x-7">
              {NAV_MODULES.map((item) => {
                const isActive = activeModule === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelectModule(item.id)}
                      className={`relative pb-1 font-sans text-sm font-medium tracking-[-0.01em] transition-colors focus:outline-none sm:text-[15px] ${
                        isActive
                          ? 'font-semibold text-[#FFFFFF]'
                          : 'text-[#FFFFFF]/65 hover:text-[#FFFFFF]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <motion.span
                          layoutId="nav-active-underline"
                          transition={WEIGHTED_SPRING}
                          className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#FFFFFF]"
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </LayoutGroup>
        </nav>

        <div
          ref={portraitWrapRef}
          className="absolute inset-0 z-10 overflow-hidden bg-[#000000]"
        >
          <img
            ref={portraitImgRef}
            src="/images/d3sko-portrait.jpg"
            alt="d3sko builder monochrome portrait"
            className="h-full w-full object-cover object-top"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#000000] via-transparent to-[#000000]/35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#000000]/65 via-transparent to-[#000000]/80"
          />
        </div>

        <div className="pointer-events-none absolute bottom-6 left-6 z-20 hidden lg:block">
          <div className="font-sans text-[11px] font-bold tracking-[0.14em] text-[#FF5D00] uppercase">
            {currentChapter.index} // ACTIVE CHAPTER
          </div>
          <div className="mt-1 font-display text-lg font-bold text-[#FFFFFF]">
            {currentChapter.title}
          </div>
        </div>

        <motion.button
          type="button"
          onClick={() => onSelectModule('overview')}
          whileHover={{ x: -3 }}
          whileTap={{ scale: 0.96 }}
          transition={TACTILE_SPRING}
          style={{ writingMode: 'vertical-rl' }}
          className="absolute top-1/2 right-0 z-30 -translate-y-1/2 bg-[#FF5D00] px-2 py-4 font-display text-[11px] font-bold tracking-[0.16em] text-[#000000] uppercase focus:outline-none"
        >
          DESK
        </motion.button>
      </div>
    </section>
  );
}
