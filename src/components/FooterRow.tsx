'use client';

import { motion } from 'framer-motion';
import { BookOpen, Github, Mail, Terminal } from 'lucide-react';
import { TACTILE_SPRING } from '../lib/motion';
import type { ModuleId } from '../types/workspace';

interface FooterRowProps {
  inkTone: 'black' | 'white';
  onSelectModule: (id: ModuleId) => void;
}

export function FooterRow({ inkTone, onSelectModule }: FooterRowProps) {
  const isWhite = inkTone === 'white';
  const textColor = isWhite ? 'text-[#FFFFFF]/65' : 'text-[#000000]/80';
  const hoverColor = isWhite ? 'hover:text-[#FFFFFF]' : 'hover:text-[#000000]';

  const toolLinks: { id: ModuleId; label: string; Icon: typeof Github }[] = [
    { id: 'todos', label: 'Tasks', Icon: Terminal },
    { id: 'notes', label: 'Notes', Icon: BookOpen },
    { id: 'about', label: 'Contact', Icon: Mail },
    { id: 'tools', label: 'Tools', Icon: Github },
  ];

  return (
    <footer className="w-full transition-colors duration-300">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-3 px-5 py-5 sm:flex-row sm:items-center sm:px-8 lg:px-12 xl:px-16 2xl:max-w-[1720px] 2xl:px-24">
        <div className={`flex items-center gap-1.5 font-sans text-xs font-medium transition-colors duration-300 ${textColor}`}>
          <span>© d3sko 2026</span>
          <span>|</span>
          <button
            type="button"
            onClick={() => onSelectModule('about')}
            className={`transition-colors focus:outline-none ${hoverColor}`}
          >
            Privacy
          </button>
        </div>

        <div className="flex items-center gap-4">
          {toolLinks.map(({ id, label, Icon }) => (
            <motion.button
              key={id}
              type="button"
              aria-label={label}
              onClick={() => onSelectModule(id)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.94 }}
              transition={TACTILE_SPRING}
              className={`transition-colors focus:outline-none ${textColor} ${hoverColor}`}
            >
              <Icon className="h-4 w-4 stroke-[1.75]" />
            </motion.button>
          ))}
        </div>
      </div>
    </footer>
  );
}
