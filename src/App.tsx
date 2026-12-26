import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppProvider, useApp } from './context/AppContext';
import { Home } from './views/Home';
import { ToolsBrowse } from './views/ToolsBrowse';
import { JobPadView } from './views/JobPadView';
import { Settings } from './views/Settings';
import { ToolDetail } from './views/ToolDetail';
import { BottomNav } from './components/BottomNav';
import type { Category, TabId, Tool } from './types';

function SparkBenchShell() {
  const { recordRecent, toastMessage } = useApp();
  const [activeTab, setActiveTab] = useState<TabId>('workbench');
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
  const [toolsSearch, setToolsSearch] = useState('');
  const [toolsCategory, setToolsCategory] = useState<Category>('All');

  const handleOpenTool = (tool: Tool) => {
    recordRecent(tool.id);
    setSelectedTool(tool);
  };

  const handleJumpToTools = (category: Category, query = '') => {
    setToolsCategory(category);
    setToolsSearch(query);
    setActiveTab('tools');
  };

  return (
    <div className="min-h-screen bg-[var(--sb-bg)] text-[var(--sb-ink)] overflow-x-hidden">
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="lg:pl-60">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            {activeTab === 'workbench' && (
              <motion.div
                key="workbench"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <Home
                  onOpenTool={handleOpenTool}
                  onJumpToTools={handleJumpToTools}
                  onOpenJobPad={() => setActiveTab('jobpad')}
                />
              </motion.div>
            )}

            {activeTab === 'tools' && (
              <motion.div
                key="tools"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <ToolsBrowse
                  search={toolsSearch}
                  onSearchChange={setToolsSearch}
                  category={toolsCategory}
                  onCategoryChange={setToolsCategory}
                  onOpenTool={handleOpenTool}
                />
              </motion.div>
            )}

            {activeTab === 'jobpad' && (
              <motion.div
                key="jobpad"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <JobPadView onOpenTool={handleOpenTool} />
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <Settings />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {selectedTool && (
          <ToolDetail tool={selectedTool} onClose={() => setSelectedTool(null)} />
        )}
      </AnimatePresence>

      {/* Global Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-[120] rounded-full px-4 py-2 text-xs font-bold shadow-lg border border-[var(--sb-border)]"
            style={{ backgroundColor: 'var(--sb-ink)', color: 'var(--sb-bg)' }}
            role="status"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <SparkBenchShell />
    </AppProvider>
  );
}

export default App;
