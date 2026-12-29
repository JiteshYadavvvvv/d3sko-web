import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CommandDrawer } from './components/CommandDrawer';
import { ModuleStubView } from './components/ModuleStubView';
import { ModuleSwitcher } from './components/ModuleSwitcher';
import { OverviewCanvas } from './components/OverviewCanvas';
import { TopBar } from './components/TopBar';
import { MODULE_SWITCH_TRANSITION } from './lib/motion';
import type { ModuleId } from './types/workspace';

export function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('overview');
  const [focusActive, setFocusActive] = useState<boolean>(true);
  const [commandOpen, setCommandOpen] = useState<boolean>(false);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    window.scrollTo({ top: 0, behavior: 'auto' });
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
            {activeModule === 'overview' ? (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={MODULE_SWITCH_TRANSITION}
              >
                <OverviewCanvas
                  focusActive={focusActive}
                  onSelectModule={handleSelectModule}
                />
              </motion.div>
            ) : (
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
            <span>D3SKO // STUDENT WORKSPACE FOUNDATION</span>
            <span>NO BACKEND CALLS — STEP 01 MOCK SURFACE</span>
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
