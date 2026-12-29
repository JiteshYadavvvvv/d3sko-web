'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AboutView } from './components/AboutView';
import { CalendarStrip } from './components/CalendarStrip';
import { FooterRow } from './components/FooterRow';
import { ModuleStubView } from './components/ModuleStubView';
import { NotesVaultView } from './components/NotesVaultView';
import { PhysicsPlayground } from './components/PhysicsPlayground';
import { RemindersView } from './components/RemindersView';
import { TodosView } from './components/TodosView';
import { TopBar } from './components/TopBar';
import { ALL_MODULES } from './data/mockWorkspace';
import { api } from './lib/api';
import { MODULE_SWITCH_TRANSITION } from './lib/motion';
import type { ModuleId, ReminderItem, TodoItem, VaultItem } from './types/workspace';

function resolveModuleFromPath(pathname: string): ModuleId {
  const clean = pathname.replace(/\/+$/, '') || '/';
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
  const [todos, setTodos] = useState<TodoItem[]>(() => api.todos.listSync());
  const [reminders, setReminders] = useState<ReminderItem[]>(() =>
    api.reminders.listSync(),
  );
  const [vaultItems, setVaultItems] = useState<VaultItem[]>(() =>
    api.notes.listSync(),
  );
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setActiveModule(resolveModuleFromPath(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const isAbout = activeModule === 'about';

  useEffect(() => {
    document.body.style.backgroundColor = isAbout ? '#000000' : '#FF5D00';
  }, [isAbout]);

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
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
        className={`flex min-h-screen flex-col transition-colors duration-300 ${
          isAbout
            ? 'bg-[#000000] text-[#FFFFFF]'
            : 'bg-[#FF5D00] text-[#000000]'
        }`}
      >
        <TopBar
          activeModule={activeModule}
          darkSurface={isAbout}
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
                className="flex flex-1 flex-col justify-between"
              >
                <PhysicsPlayground
                  todos={todos}
                  onAddTask={handleDropTask}
                  onToggleTodo={handleToggleTodo}
                  onOpenTasks={() => handleSelectModule('todos')}
                />
                <CalendarStrip
                  todos={todos}
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                  onToggleTodo={handleToggleTodo}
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

            {(activeModule === 'yt-timeline' || activeModule === 'tools') && (
              <motion.div
                key={activeModule}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={MODULE_SWITCH_TRANSITION}
              >
                <ModuleStubView moduleId={activeModule} />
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
                <AboutView />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <FooterRow
          darkSurface={isAbout}
          onSelectModule={handleSelectModule}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
