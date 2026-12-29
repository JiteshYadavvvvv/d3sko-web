'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CommandDrawer } from './components/CommandDrawer';
import { ModuleStubView } from './components/ModuleStubView';
import { ModuleSwitcher } from './components/ModuleSwitcher';
import { OverviewCanvas } from './components/OverviewCanvas';
import { RemindersView } from './components/RemindersView';
import { TodosView } from './components/TodosView';
import { TopBar } from './components/TopBar';
import { MODULES } from './data/mockWorkspace';
import { api } from './lib/api';
import { MODULE_SWITCH_TRANSITION } from './lib/motion';
import type { ModuleId, ReminderItem, TodoItem } from './types/workspace';

function resolveModuleFromPath(pathname: string): ModuleId {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const match = MODULES.find((mod) => mod.path === clean);
  return match ? match.id : 'overview';
}

export function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>(() =>
    typeof window !== 'undefined'
      ? resolveModuleFromPath(window.location.pathname)
      : 'overview',
  );
  const [focusActive, setFocusActive] = useState<boolean>(true);
  const [commandOpen, setCommandOpen] = useState<boolean>(false);
  const [todos, setTodos] = useState<TodoItem[]>(() => api.todos.listSync());
  const [reminders, setReminders] = useState<ReminderItem[]>(() =>
    api.reminders.listSync(),
  );

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };

    const handlePopState = () => {
      setActiveModule(resolveModuleFromPath(window.location.pathname));
    };

    window.addEventListener('keydown', handleShortcut);
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('keydown', handleShortcut);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    const target = MODULES.find((mod) => mod.id === id);
    if (target && window.location.pathname !== target.path) {
      window.history.pushState(null, '', target.path);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOverviewToggleTodo = async (id: string) => {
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
      <div className="relative min-h-screen bg-[#0a0a0a] text-[#f4f4f0]">
        <div aria-hidden="true" className="grain-overlay" />

        <TopBar
          focusActive={focusActive}
          onToggleFocus={() => setFocusActive((prev) => !prev)}
          onOpenCommand={() => setCommandOpen(true)}
          onResetOverview={() => handleSelectModule('overview')}
        />

        <ModuleSwitcher
          activeModule={activeModule}
          onSelect={handleSelectModule}
        />

        <main className="relative min-h-[calc(100vh-104px)]">
          <AnimatePresence mode="wait">
            {activeModule === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={MODULE_SWITCH_TRANSITION}
              >
                <OverviewCanvas
                  focusActive={focusActive}
                  todos={todos}
                  reminders={reminders}
                  onToggleTodo={handleOverviewToggleTodo}
                  onSelectModule={handleSelectModule}
                />
              </motion.div>
            )}

            {activeModule === 'todos' && (
              <motion.div
                key="todos"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={MODULE_SWITCH_TRANSITION}
              >
                <TodosView
                  todos={todos}
                  onTodosChange={setTodos}
                  onBackOverview={() => handleSelectModule('overview')}
                />
              </motion.div>
            )}

            {activeModule === 'reminders' && (
              <motion.div
                key="reminders"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={MODULE_SWITCH_TRANSITION}
              >
                <RemindersView
                  reminders={reminders}
                  onRemindersChange={setReminders}
                  onBackOverview={() => handleSelectModule('overview')}
                />
              </motion.div>
            )}

            {(activeModule === 'yt-timeline' ||
              activeModule === 'notes' ||
              activeModule === 'tools') && (
              <motion.div
                key={activeModule}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={MODULE_SWITCH_TRANSITION}
              >
                <ModuleStubView
                  moduleId={activeModule}
                  onBackOverview={() => handleSelectModule('overview')}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="border-t hairline-border bg-[#0a0a0a]">
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-3 px-4 py-6 font-mono text-[10px] tracking-[0.16em] text-[#5e5e58] uppercase sm:flex-row sm:items-center sm:px-6 lg:px-10">
            <span>D3SKO // STUDENT WORKSPACE</span>
            <span>STAGE 02 — LOCAL PERSISTENCE READY FOR D3SKO-API</span>
          </div>
        </footer>

        <CommandDrawer
          open={commandOpen}
          activeModule={activeModule}
          focusActive={focusActive}
          onClose={() => setCommandOpen(false)}
          onSelectModule={handleSelectModule}
          onToggleFocus={() => setFocusActive((prev) => !prev)}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
