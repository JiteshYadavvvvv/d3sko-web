'use client';

import { useEffect, useRef } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import { ArrowUp, BookOpen, Github, Mail, Terminal } from 'lucide-react';
import { NAV_MODULES } from '../data/mockWorkspace';
import { EDITORIAL_EASE, ScrollTrigger, gsap } from '../lib/gsap';
import { TACTILE_SPRING, WEIGHTED_SPRING } from '../lib/motion';
import type { ModuleId } from '../types/workspace';

interface AboutViewProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
}

export function AboutView({ activeModule, onSelectModule }: AboutViewProps) {
  const containerRef = useRef<HTMLElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const portraitImgRef = useRef<HTMLImageElement>(null);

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
            clearProps: 'clipPath',
          },
          0.1,
        );

      if (portraitImgRef.current && containerRef.current) {
        gsap.fromTo(
          portraitImgRef.current,
          { yPercent: -5, scale: 1.06 },
          {
            yPercent: 5,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: containerRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      }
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
    { id: 'notes', label: 'Notes', Icon: BookOpen },
    { id: 'tools', label: 'Tools', Icon: Github },
    { id: 'reminders', label: 'Reminders', Icon: Mail },
  ];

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

        <div className="my-14 max-w-xl lg:my-0">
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
            chronological reminders, lecture timelines, notes, and daily tools
            without clutter.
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

        <div className="flex flex-wrap items-center justify-between gap-4 pt-6">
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

      <div className="relative min-h-[62vh] overflow-hidden bg-[#000000] lg:min-h-screen">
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
