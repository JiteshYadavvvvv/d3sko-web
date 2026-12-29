'use client';

import { useEffect, useRef } from 'react';
import { EDITORIAL_EASE, ScrollTrigger, gsap } from '../lib/gsap';
import type { ModuleId, TodoItem } from '../types/workspace';
import { ContactPortraitSlide } from './home/ContactPortraitSlide';
import { FocusIntroSlide } from './home/FocusIntroSlide';
import { HeroCalendarSlide } from './home/HeroCalendarSlide';
import { ToolsGridSlide } from './home/ToolsGridSlide';

interface HomeShowcaseViewProps {
  todos: TodoItem[];
  selectedDate: string | null;
  onAddTask: (title: string) => void;
  onToggleTodo: (id: string) => void;
  onSelectDate: (isoDate: string | null) => void;
  onSelectModule: (id: ModuleId) => void;
  onHeaderToneChange: (tone: 'black' | 'white') => void;
}

export function HomeShowcaseView({
  todos,
  selectedDate,
  onAddTask,
  onToggleTodo,
  onSelectDate,
  onSelectModule,
  onHeaderToneChange,
}: HomeShowcaseViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const slide1Ref = useRef<HTMLDivElement>(null);
  const slide2Ref = useRef<HTMLElement>(null);
  const slide3Ref = useRef<HTMLElement>(null);
  const slide4Ref = useRef<HTMLElement>(null);

  useEffect(() => {
    onHeaderToneChange('black');
    gsap.registerPlugin(ScrollTrigger);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      const bindTone = (el: HTMLElement | null, tone: 'black' | 'white') => {
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 68px',
          end: 'bottom 68px',
          onEnter: () => onHeaderToneChange(tone),
          onEnterBack: () => onHeaderToneChange(tone),
        });
      };

      bindTone(slide1Ref.current, 'black');
      bindTone(slide2Ref.current, 'black');
      bindTone(slide3Ref.current, 'white');
      bindTone(slide4Ref.current, 'white');

      if (prefersReduced) return;

      gsap.from('.slide2-reveal', {
        yPercent: 90,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: EDITORIAL_EASE,
        scrollTrigger: {
          trigger: slide2Ref.current,
          start: 'top 76%',
          once: true,
        },
      });

      gsap.from('.slide3-reveal', {
        yPercent: 90,
        opacity: 0,
        duration: 0.85,
        stagger: 0.07,
        ease: EDITORIAL_EASE,
        scrollTrigger: {
          trigger: slide3Ref.current,
          start: 'top 76%',
          once: true,
        },
      });

      gsap.from('.slide4-reveal', {
        yPercent: 90,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: EDITORIAL_EASE,
        scrollTrigger: {
          trigger: slide4Ref.current,
          start: 'top 76%',
          once: true,
        },
      });
    }, containerRef);

    const rafId = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [onHeaderToneChange]);

  return (
    <div ref={containerRef} className="w-full">
      <HeroCalendarSlide
        ref={slide1Ref}
        todos={todos}
        selectedDate={selectedDate}
        onAddTask={onAddTask}
        onToggleTodo={onToggleTodo}
        onSelectDate={onSelectDate}
        onOpenTasks={() => onSelectModule('todos')}
      />

      <FocusIntroSlide
        ref={slide2Ref}
        onSelectModule={onSelectModule}
      />

      <ToolsGridSlide
        ref={slide3Ref}
        onSelectModule={onSelectModule}
      />

      <ContactPortraitSlide
        ref={slide4Ref}
        onSelectModule={onSelectModule}
      />
    </div>
  );
}
