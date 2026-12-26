import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Ruler,
  Key,
  Trash2,
  FlaskConical,
  PauseCircle,
  PlayCircle,
  Check,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SparkBenchLogo } from '../components/SparkBenchLogo';

type ConfirmTarget = 'pins' | 'history' | 'jobpad' | null;

export const Settings: React.FC = () => {
  const {
    theme,
    setTheme,
    unitSystem,
    setUnitSystem,
    precision,
    setPrecision,
    reduceMotion,
    setReduceMotion,
    showDevLab,
    setShowDevLab,
    apiKeys,
    setApiKey,
    pinnedIds,
    recentIds,
    jobPadItems,
    clearPins,
    clearRecent,
    clearAllJobItems,
  } = useApp();

  const [confirming, setConfirming] = useState<ConfirmTarget>(null);

  const handleConfirmClear = (target: Exclude<ConfirmTarget, null>) => {
    if (confirming !== target) {
      setConfirming(target);
      return;
    }
    if (target === 'pins') clearPins();
    else if (target === 'history') clearRecent();
    else clearAllJobItems();
    setConfirming(null);
  };

  return (
    <div className="space-y-6 pb-28 lg:pb-12 pt-4 max-w-2xl">
      <header>
        <h1 className="text-xl sm:text-2xl font-black text-[var(--sb-ink)]">Settings</h1>
        <p className="text-xs font-medium text-[var(--sb-muted)] uppercase tracking-wider mt-0.5">
          Preferences, Themes &amp; API Keys
        </p>
      </header>

      {/* Appearance & Motion */}
      <section className="space-y-2.5">
        <h2 className="text-[11px] font-bold text-[var(--sb-muted)] uppercase tracking-widest px-1">
          Appearance &amp; Motion
        </h2>
        <div className="rounded-3xl border border-[var(--sb-border)] bg-[var(--sb-card)] divide-y divide-[var(--sb-border)] overflow-hidden">
          <div className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--sb-primary) 14%, transparent)',
                  color: 'var(--sb-primary)',
                }}
              >
                {theme === 'light' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--sb-ink)]">Shop Theme</p>
                <p className="text-xs text-[var(--sb-muted)]">High-contrast Daylight or Bench Dark</p>
              </div>
            </div>
            <div className="flex rounded-xl border border-[var(--sb-border)] bg-[var(--sb-surface)] p-1 shrink-0">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors"
                style={
                  theme === 'light'
                    ? { backgroundColor: 'var(--sb-primary)', color: 'var(--sb-on-primary)' }
                    : { color: 'var(--sb-muted)' }
                }
              >
                Daylight
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors"
                style={
                  theme === 'dark'
                    ? { backgroundColor: 'var(--sb-primary)', color: 'var(--sb-on-primary)' }
                    : { color: 'var(--sb-muted)' }
                }
              >
                Dark
              </button>
            </div>
          </div>

          <div className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--sb-secondary) 14%, transparent)',
                  color: 'var(--sb-secondary)',
                }}
              >
                {reduceMotion ? (
                  <PauseCircle className="w-5 h-5" />
                ) : (
                  <PlayCircle className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--sb-ink)]">Animated Diagrams</p>
                <p className="text-xs text-[var(--sb-muted)]">
                  Pause or play flowing SVG current &amp; waves
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReduceMotion(!reduceMotion)}
              className="rounded-xl border border-[var(--sb-border)] px-3 py-1.5 text-xs font-bold cursor-pointer shrink-0"
              style={
                !reduceMotion
                  ? { backgroundColor: 'var(--sb-good-bg)', color: 'var(--sb-good-fg)', borderColor: 'transparent' }
                  : { backgroundColor: 'var(--sb-surface)', color: 'var(--sb-muted)' }
              }
            >
              {reduceMotion ? 'Paused' : 'Playing'}
            </button>
          </div>
        </div>
      </section>

      {/* Measurement & Workspace */}
      <section className="space-y-2.5">
        <h2 className="text-[11px] font-bold text-[var(--sb-muted)] uppercase tracking-widest px-1">
          Measurement &amp; Workspace
        </h2>
        <div className="rounded-3xl border border-[var(--sb-border)] bg-[var(--sb-card)] divide-y divide-[var(--sb-border)] overflow-hidden">
          <div className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'color-mix(in srgb, #0369A1 14%, transparent)', color: '#0369A1' }}
              >
                <Ruler className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--sb-ink)]">Unit System</p>
                <p className="text-xs text-[var(--sb-muted)]">Default units for upgraded tools</p>
              </div>
            </div>
            <div className="flex rounded-xl border border-[var(--sb-border)] bg-[var(--sb-surface)] p-1 shrink-0">
              <button
                type="button"
                onClick={() => setUnitSystem('imperial')}
                className="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                style={
                  unitSystem === 'imperial'
                    ? { backgroundColor: 'var(--sb-primary)', color: 'var(--sb-on-primary)' }
                    : { color: 'var(--sb-muted)' }
                }
              >
                IMP
              </button>
              <button
                type="button"
                onClick={() => setUnitSystem('metric')}
                className="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                style={
                  unitSystem === 'metric'
                    ? { backgroundColor: 'var(--sb-primary)', color: 'var(--sb-on-primary)' }
                    : { color: 'var(--sb-muted)' }
                }
              >
                METRIC
              </button>
            </div>
          </div>

          <div className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 sb-mono text-xs font-black"
                style={{ backgroundColor: 'color-mix(in srgb, #6D28D9 13%, transparent)', color: '#6D28D9' }}
              >
                .00
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--sb-ink)]">Decimal Precision</p>
                <p className="text-xs text-[var(--sb-muted)]">Rounding across live calculations</p>
              </div>
            </div>
            <select
              value={precision}
              onChange={(e) => setPrecision(Number(e.target.value))}
              aria-label="Decimal Precision"
              className="rounded-xl border border-[var(--sb-border)] bg-[var(--sb-surface)] px-3 py-2 text-xs font-bold text-[var(--sb-ink)] outline-none focus:border-[var(--sb-primary)]"
            >
              <option value={1}>1 place</option>
              <option value={2}>2 places</option>
              <option value={3}>3 places</option>
              <option value={4}>4 places</option>
            </select>
          </div>

          <div className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'color-mix(in srgb, #6D28D9 13%, transparent)', color: '#6D28D9' }}
              >
                <FlaskConical className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--sb-ink)]">Dev &amp; AI Lab Shelf</p>
                <p className="text-xs text-[var(--sb-muted)]">
                  Show 21 software dev &amp; LLM tools in Browse
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowDevLab(!showDevLab)}
              className="rounded-xl border border-[var(--sb-border)] px-3 py-1.5 text-xs font-bold cursor-pointer shrink-0"
              style={
                showDevLab
                  ? { backgroundColor: 'var(--sb-good-bg)', color: 'var(--sb-good-fg)', borderColor: 'transparent' }
                  : { backgroundColor: 'var(--sb-surface)', color: 'var(--sb-muted)' }
              }
            >
              {showDevLab ? 'Visible' : 'Hidden'}
            </button>
          </div>
        </div>
      </section>

      {/* API Keys */}
      <section className="space-y-2.5">
        <h2 className="text-[11px] font-bold text-[var(--sb-muted)] uppercase tracking-widest px-1">
          Live Data &amp; APIs (Stored Locally)
        </h2>
        <div className="rounded-3xl border border-[var(--sb-border)] bg-[var(--sb-card)] divide-y divide-[var(--sb-border)] overflow-hidden">
          {[
            {
              key: 'gemini' as const,
              title: 'Google Gemini API Key',
              subtitle: 'Powers Shop AI & contextual Ask AI drawer',
              placeholder: 'AIza...',
            },
            {
              key: 'openrouter' as const,
              title: 'OpenRouter API Key',
              subtitle: 'Optional live pricing in Prompt Cost',
              placeholder: 'sk-or-v1-...',
            },
            {
              key: 'exchangerate' as const,
              title: 'ExchangeRate API Key',
              subtitle: 'Optional live key (Frankfurter free fallback built in)',
              placeholder: 'Enter API key...',
            },
          ].map((item) => (
            <div key={item.key} className="p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <Key className="w-4 h-4 text-[var(--sb-primary)] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--sb-ink)]">{item.title}</p>
                    <p className="text-xs text-[var(--sb-muted)]">{item.subtitle}</p>
                  </div>
                </div>
                {apiKeys[item.key] && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0"
                    style={{ backgroundColor: 'var(--sb-good-bg)', color: 'var(--sb-good-fg)' }}
                  >
                    <Check className="w-3 h-3" /> Set
                  </span>
                )}
              </div>
              <input
                type="password"
                placeholder={item.placeholder}
                value={apiKeys[item.key]}
                onChange={(e) => setApiKey(item.key, e.target.value)}
                className="w-full rounded-xl border border-[var(--sb-border)] bg-[var(--sb-surface)] px-3.5 py-2.5 text-xs sb-mono text-[var(--sb-ink)] outline-none focus:border-[var(--sb-primary)]"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Data Management (inline two-step confirmation — no window.confirm or reload) */}
      <section className="space-y-2.5">
        <h2 className="text-[11px] font-bold text-[var(--sb-muted)] uppercase tracking-widest px-1">
          Data Management
        </h2>
        <div className="rounded-3xl border border-[var(--sb-border)] bg-[var(--sb-card)] divide-y divide-[var(--sb-border)] overflow-hidden">
          {[
            { id: 'pins' as const, label: 'Clear Pinned Tools', count: `${pinnedIds.length} pinned` },
            { id: 'history' as const, label: 'Clear Recent History', count: `${recentIds.length} recent` },
            { id: 'jobpad' as const, label: 'Clear Job Pad', count: `${jobPadItems.length} saved` },
          ].map((row) => {
            const isConfirm = confirming === row.id;
            return (
              <div key={row.id} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--sb-bad-bg)', color: 'var(--sb-bad-fg)' }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[var(--sb-ink)]">{row.label}</p>
                    <p className="text-xs text-[var(--sb-muted)]">{row.count}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {isConfirm && (
                    <button
                      type="button"
                      onClick={() => setConfirming(null)}
                      className="rounded-xl border border-[var(--sb-border)] px-2.5 py-1.5 text-xs font-bold text-[var(--sb-muted)] cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleConfirmClear(row.id)}
                    className="rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer transition-colors"
                    style={
                      isConfirm
                        ? { backgroundColor: 'var(--sb-bad-fg)', color: '#FFFFFF' }
                        : { backgroundColor: 'var(--sb-surface)', color: 'var(--sb-ink)' }
                    }
                  >
                    {isConfirm ? 'Confirm Clear' : 'Clear'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* About */}
      <section className="rounded-3xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-6 flex flex-col items-center text-center gap-3">
        <SparkBenchLogo size={52} />
        <div>
          <h3 className="text-lg font-black text-[var(--sb-ink)]">SparkBench</h3>
          <p className="text-xs font-medium text-[var(--sb-muted)]">
            Version 2.0 · Phase 1 Foundation &amp; Fixes
          </p>
        </div>
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider"
          style={{ backgroundColor: 'var(--sb-good-bg)', color: 'var(--sb-good-fg)' }}
        >
          <Info className="w-3.5 h-3.5" /> Offline-First · Ad-Free
        </span>
      </section>
    </div>
  );
};
