'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { EDITORIAL_EASE, gsap } from '../lib/gsap';
import { TACTILE_SPRING } from '../lib/motion';

interface AboutViewProps {
  onBackHome: () => void;
}

export function AboutView({ onBackHome }: AboutViewProps) {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.about-simple-reveal', {
        yPercent: 90,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: EDITORIAL_EASE,
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="mx-auto flex w-full max-w-[1440px] flex-1 items-center px-5 py-16 sm:px-8 lg:px-12 xl:px-16 2xl:max-w-[1600px] 2xl:px-24"
    >
      <div className="max-w-2xl">
        <h1 className="font-display text-[clamp(2.5rem,5vw,4.5rem)] font-bold leading-[0.94] tracking-[-0.045em] text-[#111111]">
          <span className="block overflow-hidden pb-2">
            <span className="about-simple-reveal block">About d3sko</span>
          </span>
        </h1>

        <p className="about-simple-reveal mt-7 font-sans text-lg leading-relaxed text-[#111111]/75 sm:text-xl">
          d3sko is a personal study desk crafted by a student who wanted fewer
          menus and more momentum. Designed around bold contrast, simple tools,
          and tactile interaction, it keeps daily work calm and immediate.
        </p>

        <div className="about-simple-reveal mt-10">
          <motion.button
            type="button"
            onClick={onBackHome}
            whileHover={{ x: -3 }}
            whileTap={{ scale: 0.97 }}
            transition={TACTILE_SPRING}
            className="inline-flex items-center gap-2 rounded-full border border-[#111111] px-6 py-3 font-sans text-sm font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#F7F7F5]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to desk</span>
          </motion.button>
        </div>
      </div>
    </section>
  );
}
