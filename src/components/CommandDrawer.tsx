'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { MODULES } from '../data/mockWorkspace';
import { DRAWER_SPRING, EDITORIAL_EASE_BEZIER, TACTILE_SPRING } from '../lib/motion';
import type { ModuleId } from '../types/workspace';

interface CommandDrawerProps {
  open: boolean;
  activeModule: ModuleId;
  focusActive: boolean;
  onClose: () => void;
  onSelectModule: (id: ModuleId) => void;
  onToggleFocus: () => void;
}

export function CommandDrawer({
  open,
  activeModule,
  focusActive,
  onClose,
  onSelectModule,
  onToggleFocus,
}: CommandDrawerProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const filteredModules = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return MODULES;
    return MODULES.filter(
      (item) =>
        item.label.toLowerCase().includes(term) ||
        item.tagline.toLowerCase().includes(term) ||
        item.index.includes(term),
    );
  }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-20 sm:pt-28">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE_BEZIER }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0a0a0a]/80 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Quick command palette"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={DRAWER_SPRING}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border hairline-border-strong bg-[#111111] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b hairline-border px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[#9b9b94]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to workspace module or action..."
                className="w-full bg-transparent font-sans text-sm text-[#f4f4f0] placeholder:text-[#5e5e58] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="rounded-md border hairline-border p-1 text-[#9b9b94] transition-colors hover:text-[#f4f4f0]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="max-h-[360px] overflow-y-auto p-2">
              <div className="px-2.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-[#5e5e58] uppercase">
                Modules
              </div>

              <div className="space-y-1">
                {filteredModules.map((mod) => {
                  const isCurrent = mod.id === activeModule;
                  return (
                    <motion.button
                      key={mod.id}
                      type="button"
                      whileHover={{ x: 3 }}
                      whileTap={{ scale: 0.99 }}
                      transition={TACTILE_SPRING}
                      onClick={() => {
                        onSelectModule(mod.id);
                        onClose();
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[#1a1a1a]"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[11px] tabular-nums text-[#5e5e58]">
                          {mod.index}
                        </span>
                        <div>
                          <div className="flex items-center gap-2 text-sm font-medium text-[#f4f4f0]">
                            <span>{mod.label}</span>
                            {isCurrent && (
                              <span className="rounded-full border hairline-border px-1.5 py-0.5 font-mono text-[9px] tracking-[0.12em] text-[#9b9b94] uppercase">
                                ACTIVE
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#9b9b94]">{mod.tagline}</p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-[#5e5e58]" />
                    </motion.button>
                  );
                })}
              </div>

              <div className="mt-2 border-t hairline-border pt-2">
                <div className="px-2.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-[#5e5e58] uppercase">
                  Session Control
                </div>
                <motion.button
                  type="button"
                  whileHover={{ x: 3 }}
                  whileTap={{ scale: 0.99 }}
                  transition={TACTILE_SPRING}
                  onClick={() => {
                    onToggleFocus();
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[#1a1a1a]"
                >
                  <span className="text-sm text-[#f4f4f0]">
                    {focusActive ? 'Pause Deep Focus Indicator' : 'Engage Deep Focus Indicator'}
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.12em] text-[#9b9b94] uppercase">
                    TOGGLE
                  </span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
