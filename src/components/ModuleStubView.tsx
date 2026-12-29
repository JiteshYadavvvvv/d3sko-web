import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Layers } from 'lucide-react';
import {
  MOCK_NOTES,
  MOCK_REMINDERS,
  MOCK_TODOS,
  MOCK_TOOLS,
  MOCK_YT_COURSES,
  MODULES,
} from '../data/mockWorkspace';
import { api } from '../lib/api';
import { EDITORIAL_EASE, gsap } from '../lib/gsap';
import { TACTILE_SPRING } from '../lib/motion';
import type { ModuleId } from '../types/workspace';
import { KineticTile } from './KineticTile';

interface ModuleStubViewProps {
  moduleId: Exclude<ModuleId, 'overview'>;
  onBackOverview: () => void;
}

const ENDPOINT_MAP: Record<Exclude<ModuleId, 'overview'>, string> = {
  todos: api.todos.endpoint,
  reminders: api.reminders.endpoint,
  'yt-timeline': api.ytCourses.endpoint,
  notes: api.notes.endpoint,
  tools: `${api.baseUrl}/api/tools (local suite)`,
};

export function ModuleStubView({ moduleId, onBackOverview }: ModuleStubViewProps) {
  const containerRef = useRef<HTMLElement>(null);
  const definition = MODULES.find((item) => item.id === moduleId)!;

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.stub-line', {
        yPercent: 108,
        duration: 0.85,
        stagger: 0.06,
        ease: EDITORIAL_EASE,
      });
      gsap.from('.stub-card', {
        y: 20,
        opacity: 0,
        duration: 0.7,
        stagger: 0.05,
        ease: EDITORIAL_EASE,
        delay: 0.12,
      });
    }, containerRef);

    return () => ctx.revert();
  }, [moduleId]);

  const previewRows = (() => {
    switch (moduleId) {
      case 'todos':
        return MOCK_TODOS.map((item) => ({
          id: item.id,
          primary: item.title,
          secondary: `${item.course} · ${item.priority.toUpperCase()}`,
          meta: item.dueLabel,
        }));
      case 'reminders':
        return MOCK_REMINDERS.map((item) => ({
          id: item.id,
          primary: item.title,
          secondary: `${item.category.toUpperCase()} · ${item.timestamp}`,
          meta: item.countdown,
        }));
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
      className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-16"
    >
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b hairline-border pb-5">
        <motion.button
          type="button"
          onClick={onBackOverview}
          whileHover={{ x: -2 }}
          whileTap={{ scale: 0.98 }}
          transition={TACTILE_SPRING}
          className="flex items-center gap-2 rounded-full border hairline-border bg-[#111111] px-3.5 py-1.5 font-mono text-[11px] tracking-[0.1em] text-[#9b9b94] uppercase transition-colors hover:border-[#f4f4f0]/35 hover:text-[#f4f4f0]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Overview</span>
        </motion.button>

        <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-[#5e5e58] uppercase">
          <Layers className="h-3.5 w-3.5" />
          <span>STUB ENDPOINT //</span>
          <span className="text-[#9b9b94]">{ENDPOINT_MAP[moduleId]}</span>
        </div>
      </div>

      <div className="mb-10">
        <div className="mb-3 font-mono text-[11px] tracking-[0.18em] text-[#5e5e58] uppercase">
          MODULE {definition.index} // STEP 01 SHELL
        </div>
        <h1 className="overflow-hidden font-display text-[clamp(2.5rem,6vw,5.25rem)] leading-[0.94] font-bold tracking-[-0.04em] text-[#f4f4f0]">
          <span className="stub-line block">{definition.label}</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base text-[#9b9b94] sm:text-lg">
          {definition.tagline}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {previewRows.map((row, idx) => (
          <div key={row.id} className="stub-card">
            <KineticTile className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <span className="font-mono text-[10px] tracking-[0.16em] text-[#5e5e58] tabular-nums">
                    0{idx + 1}
                  </span>
                  <h2 className="mt-2 truncate text-base font-medium text-[#f4f4f0] sm:text-lg">
                    {row.primary}
                  </h2>
                  <p className="mt-1 font-mono text-[11px] tracking-[0.08em] text-[#9b9b94] uppercase">
                    {row.secondary}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border hairline-border px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] tabular-nums text-[#f4f4f0] uppercase">
                  {row.meta}
                </span>
              </div>
            </KineticTile>
          </div>
        ))}
      </div>
    </section>
  );
}
