'use client';

import { useEffect, useRef } from 'react';
import { EDITORIAL_EASE, gsap } from '../lib/gsap';

export function AboutView() {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.about-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: EDITORIAL_EASE,
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="mx-auto grid min-h-[calc(100vh-148px)] w-full max-w-[1600px] grid-cols-1 gap-12 px-5 pt-8 pb-16 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:px-12"
    >
      <div className="flex flex-col justify-between border-b border-[#FFFFFF]/15 pb-10 lg:border-r lg:border-b-0 lg:pr-12 lg:pb-0">
        <div>
          <h1 className="about-reveal font-display text-[clamp(2.8rem,6vw,5.25rem)] font-bold uppercase leading-[0.9] tracking-[-0.045em] text-[#FFFFFF]">
            BUILT FOR STUDENT MOMENTUM.
          </h1>
          <p className="about-reveal mt-8 max-w-lg font-sans text-lg leading-relaxed text-[#FFFFFF]/75">
            d3sko keeps your study desk tactile and immediate — tasks,
            reminders, lecture timelines, and notes stripped back to pure
            signal.
          </p>
        </div>

        <p className="about-reveal mt-10 font-display text-sm font-bold tracking-[0.06em] text-[#FF5D00] uppercase">
          DESK WORKSPACE // 2026
        </p>
      </div>

      <div className="flex flex-col justify-between lg:pl-4">
        <div className="space-y-8">
          <div className="about-reveal border-b border-[#FFFFFF]/15 pb-6">
            <h2 className="font-display text-xs font-bold tracking-[0.12em] text-[#FFFFFF]/50 uppercase">
              Contact
            </h2>
            <a
              href="mailto:hello@d3sko.app"
              className="mt-2 inline-block font-display text-2xl font-bold text-[#FFFFFF] transition-colors hover:text-[#FF5D00] sm:text-3xl"
            >
              hello@d3sko.app
            </a>
          </div>

          <div className="about-reveal border-b border-[#FFFFFF]/15 pb-6">
            <h2 className="font-display text-xs font-bold tracking-[0.12em] text-[#FFFFFF]/50 uppercase">
              Privacy
            </h2>
            <p className="mt-2 max-w-md font-sans text-sm leading-relaxed text-[#FFFFFF]/75">
              All tasks and reminders are persisted locally in your browser
              until you connect your own d3sko-api backend instance.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
