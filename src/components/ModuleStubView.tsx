'use client';

import { useEffect, useRef } from 'react';
import {
  MOCK_NOTES,
  MOCK_TOOLS,
  MOCK_YT_COURSES,
} from '../data/mockWorkspace';
import { EDITORIAL_EASE, gsap } from '../lib/gsap';

export type StubModuleId = 'yt-timeline' | 'notes' | 'tools';

interface ModuleStubViewProps {
  moduleId: StubModuleId;
}

const TITLES: Record<StubModuleId, string> = {
  'yt-timeline': 'YT TIMELINE',
  notes: 'NOTES',
  tools: 'TOOLS',
};

export function ModuleStubView({ moduleId }: ModuleStubViewProps) {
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
  }, [moduleId]);

  const rows = (() => {
    switch (moduleId) {
      case 'yt-timeline':
        return MOCK_YT_COURSES.map((item) => ({
          id: item.id,
          primary: `${item.courseCode} — ${item.title}`,
          secondary: item.nextTopic,
          meta: item.currentTimestamp,
        }));
      case 'notes':
        return MOCK_NOTES.map((item) => ({
          id: item.id,
          primary: item.title,
          secondary: `${item.course} · ${item.pagesOrLines}`,
          meta: item.format,
        }));
      case 'tools':
        return MOCK_TOOLS.map((item) => ({
          id: item.id,
          primary: item.name,
          secondary: item.status,
          meta: item.metric,
        }));
    }
  })();

  return (
    <section
      ref={containerRef}
      className="mx-auto w-full max-w-[1600px] px-5 pt-6 pb-16 sm:px-8 lg:px-12"
    >
      <div className="stub-reveal mb-8 border-b border-[#000000]/25 pb-6">
        <h1 className="font-display text-[clamp(2.8rem,6.5vw,5.5rem)] font-bold uppercase leading-[0.88] tracking-[-0.045em] text-[#FFFFFF]">
          {TITLES[moduleId]}
        </h1>
      </div>

      <div className="divide-y divide-[#000000]/18">
        {rows.map((row) => (
          <div
            key={row.id}
            className="stub-reveal flex flex-col justify-between gap-2 py-5 sm:flex-row sm:items-center"
          >
            <div>
              <h2 className="font-display text-xl font-bold uppercase tracking-[-0.02em] text-[#FFFFFF]">
                {row.primary}
              </h2>
              <p className="mt-1 font-sans text-xs font-semibold uppercase text-[#000000]/75">
                {row.secondary}
              </p>
            </div>
            <span className="font-display text-sm font-bold tabular-nums text-[#000000] uppercase">
              {row.meta}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
