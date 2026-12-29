'use client';

import { forwardRef } from 'react';
import type { TodoItem } from '../../types/workspace';
import { CalendarStrip } from '../CalendarStrip';
import { PhysicsPlayground } from '../PhysicsPlayground';

interface HeroCalendarSlideProps {
  todos: TodoItem[];
  selectedDate: string | null;
  onAddTask: (title: string) => void;
  onToggleTodo: (id: string) => void;
  onSelectDate: (isoDate: string | null) => void;
  onOpenTasks: () => void;
}

export const HeroCalendarSlide = forwardRef<HTMLDivElement, HeroCalendarSlideProps>(
  function HeroCalendarSlide(
    {
      todos,
      selectedDate,
      onAddTask,
      onToggleTodo,
      onSelectDate,
      onOpenTasks,
    },
    ref,
  ) {
    return (
      <div
        ref={ref}
        className="flex min-h-[100dvh] w-full flex-col justify-between bg-[#FF5D00] pt-24 pb-10 text-[#000000]"
      >
        <PhysicsPlayground
          todos={todos}
          onAddTask={onAddTask}
          onToggleTodo={onToggleTodo}
          onOpenTasks={onOpenTasks}
        />
        <CalendarStrip
          todos={todos}
          selectedDate={selectedDate}
          onSelectDate={onSelectDate}
          onToggleTodo={onToggleTodo}
        />
      </div>
    );
  },
);
