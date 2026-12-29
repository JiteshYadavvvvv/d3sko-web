'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AboutView } from './components/AboutView';
import { AcademicsView } from './components/AcademicsView';
import { FooterRow } from './components/FooterRow';
import { HomeShowcaseView } from './components/HomeShowcaseView';
import { NotesVaultView } from './components/NotesVaultView';
import { RemindersView } from './components/RemindersView';
import { TodosView } from './components/TodosView';
import { ToolsView } from './components/ToolsView';
import { TopBar } from './components/TopBar';
import { YtTimelineView } from './components/YtTimelineView';
import { ALL_MODULES } from './data/mockWorkspace';
import { api } from './lib/api';
import { MODULE_SWITCH_TRANSITION } from './lib/motion';
import type {
  ModuleId,
  ReminderItem,
  SyllabusUnit,
  TodoItem,
  VaultItem,
  YtQueueItem,
} from './types/workspace';

interface RouteSurface {
  bgHex: string;
  surfaceClass: string;
  inkTone: 'black' | 'white';
}

const ROUTE_SURFACES: Record<ModuleId, RouteSurface> = {
  overview: {
    bgHex: '#FF5D00',
    surfaceClass: 'bg-[#FF5D00] text-[#000000]',
    inkTone: 'black',
  },
  notes: {
    bgHex: '#F4F2EE',
    surfaceClass: 'bg-[#F4F2EE] text-[#0a0a0a]',
    inkTone: 'black',
  },
  about: {
    bgHex: '#F7F7F5',
    surfaceClass: 'bg-[#F7F7F5] text-[#111111]',
    inkTone: 'black',
  },
  todos: {
    bgHex: '#000000',
    surfaceClass: 'bg-[#000000] text-[#FFFFFF]',
    inkTone: 'white',
  },
  reminders: {
    bgHex: '#000000',
    surfaceClass: 'bg-[#000000] text-[#FFFFFF]',
    inkTone: 'white',
  },
  academics: {
    bgHex: '#000000',
    surfaceClass: 'bg-[#000000] text-[#FFFFFF]',
    inkTone: 'white',
  },
  'yt-timeline': {
    bgHex: '#050505',
    surfaceClass: 'bg-[#050505] text-[#FFFFFF]',
    inkTone: 'white',
  },
  tools: {
    bgHex: '#000000',
    surfaceClass: 'bg-[#000000] text-[#FFFFFF]',
    inkTone: 'white',
  },
};

function resolveModuleFromPath(pathname: string): ModuleId {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/yt-timeline') return 'yt-timeline';
  const match = ALL_MODULES.find((mod) => mod.path === clean);
  return match ? match.id : 'overview';
}

function todayIsoDate(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>(() =>
    typeof window !== 'undefined'
      ? resolveModuleFromPath(window.location.pathname)
      : 'overview',
  );
  const [homeInkTone, setHomeInkTone] = useState<'black' | 'white'>('black');
  const [todos, setTodos] = useState<TodoItem[]>(() => api.todos.listSync());
  const [reminders, setReminders] = useState<ReminderItem[]>(() =>
    api.reminders.listSync(),
  );
  const [vaultItems, setVaultItems] = useState<VaultItem[]>(() =>
    api.notes.listSync(),
  );
  const [ytItems, setYtItems] = useState<YtQueueItem[]>(() =>
    api.ytQueue.listSync(),
  );
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setActiveModule(resolveModuleFromPath(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const surface = ROUTE_SURFACES[activeModule];
  const isOverview = activeModule === 'overview';
  const headerInkTone = isOverview ? homeInkTone : surface.inkTone;

  const handleHomeToneChange = useCallback((tone: 'black' | 'white') => {
    setHomeInkTone(tone);
  }, []);

  useEffect(() => {
    document.body.style.backgroundColor = surface.bgHex;
    document.documentElement.style.backgroundColor = surface.bgHex;
  }, [surface.bgHex]);

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    if (id === 'overview') setHomeInkTone('black');
    const target = ALL_MODULES.find((mod) => mod.id === id);
    if (target && window.location.pathname !== target.path) {
      window.history.pushState(null, '', target.path);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleDropTask = async (title: string) => {
    const dueDate = selectedDate || todayIsoDate();
    const previous = todos;
    const optimistic: TodoItem = {
      id: `td-temp-${Date.now()}`,
      title,
      priority: 'high',
      dueDate,
      tag: 'DESK',
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTodos([optimistic, ...previous]);
    try {
      const created = await api.todos.create({
        title,
        priority: 'high',
        dueDate,
        tag: 'DESK',
      });
      setTodos([created, ...previous]);
    } catch {
      setTodos(previous);
    }
  };

  const handlePushUnitToTasks = async (
    courseCode: string,
    unit: SyllabusUnit,
  ) => {
    const previous = todos;
    const title = `${unit.unitNumber}: ${unit.title}`;
    const dueDate = todayIsoDate();
    const optimistic: TodoItem = {
      id: `td-temp-${Date.now()}`,
      title,
      priority: 'medium',
      dueDate,
      tag: courseCode,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTodos([optimistic, ...previous]);
    try {
      const created = await api.todos.create({
        title,
        priority: 'medium',
        dueDate,
        tag: courseCode,
      });
      setTodos([created, ...previous]);
    } catch {
      setTodos(previous);
    }
  };

  const handleToggleTodo = async (id: string) => {
    const previous = todos;
    setTodos(
      previous.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    );
    try {
      const persisted = await api.todos.toggle(id);
      setTodos(persisted);
    } catch {
      setTodos(previous);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`flex min-h-screen flex-col transition-colors duration-300 ${surface.surfaceClass}`}
      >
        <TopBar
          activeModule={activeModule}
          inkTone={headerInkTone}
          fixed={isOverview}
          onSelectModule={handleSelectModule}
        />

        <main className="flex flex-1 flex-col">
          <AnimatePresence mode="wait">
            {activeModule === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={MODULE_SWITCH_TRANSITION}
                className="flex flex-1 flex-col"
              >
                <HomeShowcaseView
                  todos={todos}
                  selectedDate={selectedDate}
                  onAddTask={handleDropTask}
                  onToggleTodo={handleToggleTodo}
                  onSelectDate={setSelectedDate}
                  onSelectModule={handleSelectModule}
                  onHeaderToneChange={handleHomeToneChange}
                />
              </motion.div>
            )}

            {activeModule === 'todos' && (
              <motion.div
                key="todos"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={MODULE_SWITCH_TRANSITION}
              >
                <TodosView todos={todos} onTodosChange={setTodos} />
              </motion.div>
            )}

            {activeModule === 'reminders' && (
              <motion.div
                key="reminders"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={MODULE_SWITCH_TRANSITION}
              >
                <RemindersView
                  reminders={reminders}
                  onRemindersChange={setReminders}
                />
              </motion.div>
            )}

            {activeModule === 'academics' && (
              <motion.div
                key="academics"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={MODULE_SWITCH_TRANSITION}
              >
                <AcademicsView
                  onPushUnitToTasks={handlePushUnitToTasks}
                  onSelectModule={handleSelectModule}
                />
              </motion.div>
            )}

            {activeModule === 'notes' && (
              <motion.div
                key="notes"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={MODULE_SWITCH_TRANSITION}
              >
                <NotesVaultView
                  items={vaultItems}
                  onItemsChange={setVaultItems}
                />
              </motion.div>
            )}

            {activeModule === 'yt-timeline' && (
              <motion.div
                key="yt-timeline"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={MODULE_SWITCH_TRANSITION}
              >
                <YtTimelineView
                  items={ytItems}
                  onItemsChange={setYtItems}
                />
              </motion.div>
            )}

            {activeModule === 'tools' && (
              <motion.div
                key="tools"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={MODULE_SWITCH_TRANSITION}
              >
                <ToolsView />
              </motion.div>
            )}

            {activeModule === 'about' && (
              <motion.div
                key="about"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={MODULE_SWITCH_TRANSITION}
                className="flex flex-1 flex-col"
              >
                <AboutView onBackHome={() => handleSelectModule('overview')} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {!isOverview && (
          <FooterRow
            inkTone={surface.inkTone}
            onSelectModule={handleSelectModule}
          />
        )}
      </div>
    </MotionConfig>
  );
}

export default App;
