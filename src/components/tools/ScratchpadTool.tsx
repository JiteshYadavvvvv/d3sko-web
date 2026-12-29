'use client';

import { useEffect, useMemo, useState } from 'react';

const SCRATCHPAD_STORAGE_KEY = 'd3sko:scratchpad:v1';

function readScratchpad(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(SCRATCHPAD_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function ScratchpadTool() {
  const [text, setText] = useState<string>(readScratchpad);

  useEffect(() => {
    try {
      window.localStorage.setItem(SCRATCHPAD_STORAGE_KEY, text);
    } catch {
      return;
    }
  }, [text]);

  const counts = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    return { words, chars };
  }, [text]);

  return (
    <div className="flex flex-col pt-4">
      <div className="mb-4 flex items-center justify-between border-b border-[#FFFFFF]/20 pb-3 font-sans text-xs font-semibold tracking-[0.08em] text-[#FFFFFF]/55 uppercase">
        <div className="flex items-center gap-5 tabular-nums">
          <span>{counts.words} Words</span>
          <span>{counts.chars} Chars</span>
        </div>

        {text.length > 0 && (
          <button
            type="button"
            onClick={() => setText('')}
            className="text-[#FF5D00] transition-opacity hover:opacity-80 focus:outline-none"
          >
            Clear
          </button>
        )}
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Scratch pad — formulas, rough outlines, quick numbers. Auto-saved locally."
        className="min-h-[46vh] w-full resize-none bg-transparent font-sans text-base leading-relaxed text-[#FFFFFF] placeholder:text-[#FFFFFF]/30 focus:outline-none sm:text-lg"
      />
    </div>
  );
}
