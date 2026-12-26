import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { usePersistence } from '../hooks/usePersistence';
import { TOOLS } from '../data';

export type ThemeMode = 'light' | 'dark';
export type UnitSystem = 'metric' | 'imperial';
export type ApiProvider = 'gemini' | 'openrouter' | 'exchangerate';

export interface JobPadItem {
  id: string;
  toolId: string;
  toolName: string;
  category: string;
  summary: string;
  detail?: string;
  done: boolean;
  createdAt: number;
}

interface AppContextValue {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  unitSystem: UnitSystem;
  setUnitSystem: (sys: UnitSystem) => void;
  precision: number;
  setPrecision: (p: number) => void;
  reduceMotion: boolean;
  setReduceMotion: (val: boolean) => void;
  showDevLab: boolean;
  setShowDevLab: (val: boolean) => void;
  pinnedIds: string[];
  togglePin: (id: string) => void;
  clearPins: () => void;
  recentIds: string[];
  recordRecent: (id: string) => void;
  clearRecent: () => void;
  apiKeys: Record<ApiProvider, string>;
  setApiKey: (provider: ApiProvider, value: string) => void;
  jobPadItems: JobPadItem[];
  addJobItem: (item: Omit<JobPadItem, 'id' | 'done' | 'createdAt'>) => void;
  toggleJobItem: (id: string) => void;
  removeJobItem: (id: string) => void;
  clearCompletedJobItems: () => void;
  clearAllJobItems: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = usePersistence<ThemeMode>('pref_theme', 'light');
  const [unitSystem, setUnitSystem] = usePersistence<UnitSystem>('pref_unit_system', 'imperial');
  const [precision, setPrecision] = usePersistence<number>('pref_precision', 2);
  const [reduceMotion, setReduceMotion] = usePersistence<boolean>('pref_reduce_motion', false);
  const [showDevLab, setShowDevLab] = usePersistence<boolean>('pref_show_dev_lab', false);

  const [pinnedIds, setPinnedIds] = usePersistence<string[]>('pinned_tools', []);
  const [recentIds, setRecentIds] = usePersistence<string[]>('recent_tools', []);

  const [geminiKey, setGeminiKey] = usePersistence<string>('api_key_gemini', '');
  const [openRouterKey, setOpenRouterKey] = usePersistence<string>('api_key_openrouter', '');
  const [exchangeRateKey, setExchangeRateKey] = usePersistence<string>('api_key_exchangerate', '');

  const [jobPadItems, setJobPadItems] = usePersistence<JobPadItem[]>('sparkbench_job_pad', []);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync theme and motion state to documentElement
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#F6F3EC' : '#161513');
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.toggle('motion-paused', reduceMotion);
  }, [reduceMotion]);

  // Migrate stale tool IDs once on mount
  useEffect(() => {
    const validIds = new Set(TOOLS.map((t) => t.id));
    setPinnedIds((prev) => {
      const next = prev.filter((id) => validIds.has(id));
      return next.length === prev.length ? prev : next;
    });
    setRecentIds((prev) => {
      const next = prev.filter((id) => validIds.has(id));
      return next.length === prev.length ? prev : next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, [setTheme]);

  const togglePin = useCallback(
    (id: string) => {
      setPinnedIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
      );
    },
    [setPinnedIds]
  );

  const clearPins = useCallback(() => {
    setPinnedIds([]);
    showToast('Pinned tools cleared');
  }, [setPinnedIds, showToast]);

  const recordRecent = useCallback(
    (id: string) => {
      setRecentIds((prev) => [id, ...prev.filter((item) => item !== id)].slice(0, 8));
    },
    [setRecentIds]
  );

  const clearRecent = useCallback(() => {
    setRecentIds([]);
    showToast('Recent history cleared');
  }, [setRecentIds, showToast]);

  const setApiKey = useCallback(
    (provider: ApiProvider, value: string) => {
      if (provider === 'gemini') setGeminiKey(value);
      else if (provider === 'openrouter') setOpenRouterKey(value);
      else setExchangeRateKey(value);
    },
    [setGeminiKey, setOpenRouterKey, setExchangeRateKey]
  );

  const addJobItem = useCallback(
    (item: Omit<JobPadItem, 'id' | 'done' | 'createdAt'>) => {
      const newItem: JobPadItem = {
        ...item,
        id: `jp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        done: false,
        createdAt: Date.now(),
      };
      setJobPadItems((prev) => [newItem, ...prev]);
      showToast('Saved to Job Pad');
    },
    [setJobPadItems, showToast]
  );

  const toggleJobItem = useCallback(
    (id: string) => {
      setJobPadItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
      );
    },
    [setJobPadItems]
  );

  const removeJobItem = useCallback(
    (id: string) => {
      setJobPadItems((prev) => prev.filter((item) => item.id !== id));
    },
    [setJobPadItems]
  );

  const clearCompletedJobItems = useCallback(() => {
    setJobPadItems((prev) => prev.filter((item) => !item.done));
    showToast('Cleared completed items');
  }, [setJobPadItems, showToast]);

  const clearAllJobItems = useCallback(() => {
    setJobPadItems([]);
    showToast('Job Pad cleared');
  }, [setJobPadItems, showToast]);

  const value = useMemo<AppContextValue>(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      unitSystem,
      setUnitSystem,
      precision,
      setPrecision,
      reduceMotion,
      setReduceMotion,
      showDevLab,
      setShowDevLab,
      pinnedIds,
      togglePin,
      clearPins,
      recentIds,
      recordRecent,
      clearRecent,
      apiKeys: {
        gemini: geminiKey,
        openrouter: openRouterKey,
        exchangerate: exchangeRateKey,
      },
      setApiKey,
      jobPadItems,
      addJobItem,
      toggleJobItem,
      removeJobItem,
      clearCompletedJobItems,
      clearAllJobItems,
      toastMessage,
      showToast,
    }),
    [
      theme,
      setTheme,
      toggleTheme,
      unitSystem,
      setUnitSystem,
      precision,
      setPrecision,
      reduceMotion,
      setReduceMotion,
      showDevLab,
      setShowDevLab,
      pinnedIds,
      togglePin,
      clearPins,
      recentIds,
      recordRecent,
      clearRecent,
      geminiKey,
      openRouterKey,
      exchangeRateKey,
      setApiKey,
      jobPadItems,
      addJobItem,
      toggleJobItem,
      removeJobItem,
      clearCompletedJobItems,
      clearAllJobItems,
      toastMessage,
      showToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
