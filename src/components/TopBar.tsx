'use client';

import { LayoutGroup, motion } from 'framer-motion';
import { NAV_MODULES } from '../data/mockWorkspace';
import { TACTILE_SPRING, WEIGHTED_SPRING } from '../lib/motion';
import type { ModuleId } from '../types/workspace';

interface TopBarProps {
  activeModule: ModuleId;
  darkSurface: boolean;
  onSelectModule: (id: ModuleId) => void;
}

export function TopBar({
  activeModule,
  darkSurface,
  onSelectModule,
}: TopBarProps) {
  const inkColor = darkSurface ? 'text-[#FFFFFF]' : 'text-[#000000]';
  const mutedInk = darkSurface
    ? 'text-[#FFFFFF]/65 hover:text-[#FFFFFF]'
    : 'text-[#000000]/75 hover:text-[#000000]';
  const underlineColor = darkSurface ? 'bg-[#FFFFFF]' : 'bg-[#000000]';

  return (
    <header className="relative z-40 w-full">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-baseline justify-between gap-x-8 gap-y-3 px-5 py-5 sm:px-8 sm:py-6 lg:px-12">
        <motion.button
          type="button"
          onClick={() => onSelectModule('overview')}
          whileHover={{ x: 2 }}
          whileTap={{ scale: 0.97 }}
          transition={TACTILE_SPRING}
          className={`font-display text-2xl font-bold tracking-[-0.045em] focus:outline-none sm:text-[28px] ${inkColor}`}
        >
          d3sko
        </motion.button>

        <nav aria-label="Primary navigation">
          <LayoutGroup id="d3sko-plain-nav">
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:gap-x-7">
              {NAV_MODULES.map((item) => {
                const isActive = activeModule === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelectModule(item.id)}
                      className={`relative pb-1 font-sans text-sm font-medium tracking-[-0.01em] transition-colors focus:outline-none sm:text-[15px] ${
                        isActive ? `${inkColor} font-semibold` : mutedInk
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <motion.span
                          layoutId="nav-active-underline"
                          transition={WEIGHTED_SPRING}
                          className={`absolute right-0 bottom-0 left-0 h-[2px] ${underlineColor}`}
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </LayoutGroup>
        </nav>
      </div>
    </header>
  );
}
