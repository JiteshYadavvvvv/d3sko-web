'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { EDITORIAL_EASE, gsap } from '../lib/gsap';
import { MODULE_SWITCH_TRANSITION, WEIGHTED_SPRING } from '../lib/motion';
import { CgpaCalculatorTool } from './tools/CgpaCalculatorTool';
import { FocusTimerTool } from './tools/FocusTimerTool';
import { ScratchpadTool } from './tools/ScratchpadTool';

type ToolTabId = 'timer' | 'cgpa' | 'scratchpad';

const TOOL_TABS: { id: ToolTabId; label: string; headline: string }[] = [
  { id: 'timer', label: 'Focus Timer', headline: 'FOCUS TIMER' },
  { id: 'cgpa', label: 'CGPA Calculator', headline: 'CGPA TARGET' },
  { id: 'scratchpad', label: 'Quick Scratchpad', headline: 'SCRATCHPAD' },
];

export function ToolsView() {
  const containerRef = useRef<HTMLElement>(null);
  const [activeTool, setActiveTool] = useState<ToolTabId>('timer');

  const currentTab = TOOL_TABS.find((tab) => tab.id === activeTool)!;

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.tool-title-line', {
        yPercent: 100,
        duration: 0.85,
        stagger: 0.08,
        ease: EDITORIAL_EASE,
      });
    }, containerRef);

    return () => ctx.revert();
  }, [activeTool]);

  return (
    <section
      ref={containerRef}
      className="mx-auto w-full max-w-[1440px] px-5 pt-6 pb-16 sm:px-8 lg:px-12 xl:px-16 2xl:max-w-[1600px] 2xl:px-24"
    >
      <div className="mb-8 border-b border-[#FFFFFF]/20 pb-6">
        <div className="overflow-hidden">
          <span className="tool-title-line block font-sans text-xs font-semibold tracking-[0.12em] text-[#FF5D00] uppercase">
            Student Daily Tools
          </span>
        </div>
        <h1 className="mt-2 overflow-hidden font-display text-[clamp(2.5rem,5vw,4.5rem)] font-bold uppercase leading-[0.88] tracking-[-0.045em] text-[#FFFFFF]">
          <span className="tool-title-line block">{currentTab.headline}</span>
        </h1>
      </div>

      <div className="mb-8 border-b border-[#FFFFFF]/20">
        <LayoutGroup id="tools-tab-switcher">
          <div className="no-scrollbar flex items-center gap-7 overflow-x-auto">
            {TOOL_TABS.map((tab) => {
              const isActive = tab.id === activeTool;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTool(tab.id)}
                  className={`relative shrink-0 pb-3.5 font-sans text-sm font-semibold whitespace-nowrap transition-colors focus:outline-none ${
                    isActive ? 'text-[#FFFFFF]' : 'text-[#FFFFFF]/45 hover:text-[#FFFFFF]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="tools-tab-underline"
                      transition={WEIGHTED_SPRING}
                      className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#FF5D00]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      <AnimatePresence mode="wait">
        {activeTool === 'timer' && (
          <motion.div
            key="timer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={MODULE_SWITCH_TRANSITION}
          >
            <FocusTimerTool />
          </motion.div>
        )}

        {activeTool === 'cgpa' && (
          <motion.div
            key="cgpa"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={MODULE_SWITCH_TRANSITION}
          >
            <CgpaCalculatorTool />
          </motion.div>
        )}

        {activeTool === 'scratchpad' && (
          <motion.div
            key="scratchpad"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={MODULE_SWITCH_TRANSITION}
          >
            <ScratchpadTool />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
