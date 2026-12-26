import React from 'react';
import { Home, Wrench, ClipboardList, Settings, Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';
import type { TabId } from '../types';
import { useApp } from '../context/AppContext';
import { SparkBenchLogo } from './SparkBenchLogo';

interface BottomNavProps {
  activeTab: TabId;
  onTabChange: (id: TabId) => void;
}

const TABS: Array<{ id: TabId; icon: React.ComponentType<{ className?: string }>; label: string }> = [
  { id: 'workbench', icon: Home, label: 'Workbench' },
  { id: 'tools', icon: Wrench, label: 'Tools' },
  { id: 'jobpad', icon: ClipboardList, label: 'Job Pad' },
  { id: 'settings', icon: Settings, label: 'Settings' },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const { jobPadItems, theme, toggleTheme, showDevLab } = useApp();
  const openCount = jobPadItems.filter((item) => !item.done).length;

  return (
    <>
      {/* Desktop Sidebar Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-60 border-r border-[var(--sb-border)] bg-[var(--sb-surface)] z-30 p-4">
        <div className="flex items-center gap-3 pb-4 mb-4 border-b border-[var(--sb-border)]">
          <SparkBenchLogo size={36} className="shrink-0" />
          <div className="min-w-0">
            <p className="text-base font-black leading-none text-[var(--sb-ink)]">SparkBench</p>
            <p className="text-[11px] font-medium text-[var(--sb-muted)] mt-1 truncate">
              Build Physical. Wire Smart.
            </p>
          </div>
        </div>

        <nav className="flex flex-col gap-1.5" aria-label="Primary navigation">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className="flex items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition-all cursor-pointer"
                style={
                  isActive
                    ? {
                        backgroundColor: 'var(--sb-primary)',
                        color: 'var(--sb-on-primary)',
                      }
                    : { color: 'var(--sb-muted)' }
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </span>
                {tab.id === 'jobpad' && openCount > 0 && (
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px] font-bold sb-mono"
                    style={
                      isActive
                        ? { backgroundColor: 'rgba(255,255,255,0.22)', color: 'var(--sb-on-primary)' }
                        : { backgroundColor: 'var(--sb-card)', color: 'var(--sb-primary)' }
                    }
                  >
                    {openCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto space-y-2.5 pt-4 border-t border-[var(--sb-border)]">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-between rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-3 py-2.5 text-xs font-bold text-[var(--sb-ink)] cursor-pointer hover:border-[var(--sb-primary)] transition-colors"
          >
            <span className="flex items-center gap-2">
              {theme === 'light' ? (
                <Sun className="w-4 h-4 text-[var(--sb-primary)]" />
              ) : (
                <Moon className="w-4 h-4 text-[var(--sb-primary)]" />
              )}
              <span>{theme === 'light' ? 'Daylight Shop' : 'Bench Dark'}</span>
            </span>
            <span className="text-[10px] uppercase tracking-wider text-[var(--sb-muted)]">Switch</span>
          </button>
          <p className="text-[11px] text-[var(--sb-muted)] px-1">
            {showDevLab ? 'Dev & AI Lab: Visible' : 'DIY Focus · Offline-First'}
          </p>
        </div>
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--sb-border)] bg-[var(--sb-card)]/95 backdrop-blur-lg"
        aria-label="Primary navigation"
      >
        <div className="mx-auto max-w-xl grid grid-cols-4 px-2 py-2 gap-1">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className="relative flex flex-col items-center justify-center rounded-2xl py-1.5 transition-colors cursor-pointer"
                style={{
                  color: isActive ? 'var(--sb-primary)' : 'var(--sb-muted)',
                  backgroundColor: isActive ? 'var(--sb-surface)' : 'transparent',
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-active-pill"
                    className="absolute -top-2 h-[3px] w-8 rounded-full"
                    style={{ backgroundColor: 'var(--sb-primary)' }}
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }}
                  />
                )}
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {tab.id === 'jobpad' && openCount > 0 && (
                    <span
                      className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 rounded-full px-1 flex items-center justify-center text-[10px] font-black sb-mono"
                      style={{
                        backgroundColor: 'var(--sb-secondary)',
                        color: 'var(--sb-on-secondary)',
                      }}
                    >
                      {openCount}
                    </span>
                  )}
                </div>
                <span className="mt-1 text-[11px] font-bold tracking-tight leading-none">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
