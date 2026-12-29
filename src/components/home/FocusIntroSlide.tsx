'use client';

import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { TACTILE_SPRING } from '../../lib/motion';
import type { ModuleId } from '../../types/workspace';
import { EditorialDeskSculpture } from '../EditorialDeskSculpture';

interface FocusIntroSlideProps {
  onSelectModule: (id: ModuleId) => void;
}

export const FocusIntroSlide = forwardRef<HTMLElement, FocusIntroSlideProps>(
  function FocusIntroSlide({ onSelectModule }, ref) {
    return (
      <section
        ref={ref}
        className="flex min-h-[100dvh] w-full items-center bg-[#F7F7F5] px-5 pt-28 pb-24 text-[#111111] sm:px-8 lg:px-12 xl:px-16 2xl:px-24"
      >
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16 2xl:max-w-[1720px]">
          <div className="lg:col-span-6">
            <h2 className="font-display text-[clamp(2.6rem,5vw,5rem)] font-bold leading-[0.94] tracking-[-0.045em] text-[#111111]">
              <span className="block overflow-hidden pb-1">
                <span className="slide2-reveal block">Built for</span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span className="slide2-reveal block">Focused Study.</span>
              </span>
            </h2>

            <p className="slide2-reveal mt-8 max-w-xl font-sans text-lg leading-relaxed text-[#111111]/75 sm:text-xl">
              A quiet, high-contrast workspace uniting daily tasks, lecture
              timelines, and notes in one distraction-free desk.
            </p>

            <div className="slide2-reveal mt-10">
              <motion.button
                type="button"
                onClick={() => onSelectModule('about')}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={TACTILE_SPRING}
                className="rounded-full border border-[#111111] px-7 py-3.5 font-sans text-sm font-semibold tracking-[-0.01em] text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#F7F7F5]"
              >
                Discover more about d3sko
              </motion.button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <EditorialDeskSculpture />
          </div>
        </div>
      </section>
    );
  },
);
