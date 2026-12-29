'use client';

import { useEffect, useRef } from 'react';
import { MOCK_YT_COURSES } from '../data/mockWorkspace';
import { EDITORIAL_EASE, gsap } from '../lib/gsap';

export function ModuleStubView() {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.stub-reveal', {
        y: 20,
        opacity: 0,
        duration: 0.75,
        stagger: 0.06,
        ease: EDITORIAL_EASE,
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="mx-auto w-full max-w-[1600px] px-5 pt-6 pb-16 sm:px-8 lg:px-12"
    >
      <div className="stub-reveal mb-8 border-b border-[#FFFFFF]/20 pb-6">
        <h1 className="font-display text-[clamp(2.8rem,6.5vw,5.5rem)] font-bold uppercase leading-[0.88] tracking-[-0.045em] text-[#FFFFFF]">
          YT TIMELINE
        </h1>
      </div>

      <div className="divide-y divide-[#FFFFFF]/15">
        {MOCK_YT_COURSES.map((item) => (
          <div
            key={item.id}
            className="stub-reveal flex flex-col justify-between gap-2 py-5 sm:flex-row sm:items-center"
          >
            <div>
              <h2 className="font-display text-xl font-bold uppercase tracking-[-0.02em] text-[#FFFFFF]">
                {item.courseCode} — {item.title}
              </h2>
              <p className="mt-1 font-sans text-xs font-semibold uppercase text-[#FFFFFF]/60">
                {item.nextTopic}
              </p>
            </div>
            <span className="font-display text-sm font-bold tabular-nums text-[#FF5D00] uppercase">
              {item.currentTimestamp}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
