'use client';

import { LayoutGroup, motion } from 'framer-motion';
import { MODULES } from '../data/mockWorkspace';
import { WEIGHTED_SPRING } from '../lib/motion';
import type { ModuleId } from '../types/workspace';

interface ModuleSwitcherProps {
  activeModule: ModuleId;
  onSelect: (id: ModuleId) => void;
}

export function ModuleSwitcher({ activeModule, onSelect }: ModuleSwitcherProps) {
  return (
    <nav
      aria-label="Workspace modules"
      className="sticky top-14 z-30 h-12 border-b hairline-border bg-[#0a0a0a]/95 backdrop-blur-md"
    >
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <LayoutGroup id="d3sko-module-switcher">
          <div className="no-scrollbar flex h-full w-full items-center gap-1 overflow-x-auto sm:gap-2">
            {MODULES.map((mod) => {
              const isActive = mod.id === activeModule;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onSelect(mod.id)}
                  className={`relative flex h-8 shrink-0 items-center gap-2 rounded-full px-3.5 font-mono text-[11px] tracking-[0.06em] whitespace-nowrap transition-colors focus:outline-none ${
                    isActive
                      ? 'text-[#0a0a0a]'
                      : 'text-[#9b9b94] hover:text-[#f4f4f0]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-module-pill"
                      transition={WEIGHTED_SPRING}
                      className="absolute inset-0 rounded-full bg-[#f4f4f0]"
                    />
                  )}
                  <span
                    className={`relative z-10 text-[10px] tabular-nums ${
                      isActive ? 'text-[#0a0a0a]/65' : 'text-[#5e5e58]'
                    }`}
                  >
                    {mod.index}
                  </span>
                  <span className="relative z-10 font-medium uppercase">
                    <span className="sm:hidden">{mod.shortLabel}</span>
                    <span className="hidden sm:inline">{mod.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        <div className="hidden shrink-0 items-center gap-2 pl-4 font-mono text-[10px] tracking-[0.14em] text-[#5e5e58] uppercase lg:flex">
          <span>STAGE 02</span>
          <span>/</span>
          <span className="text-[#9b9b94]">LOCAL SYNC</span>
        </div>
      </div>
    </nav>
  );
}
