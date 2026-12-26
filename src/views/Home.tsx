import React, { useMemo, useState } from 'react';
import {
  Sun,
  Moon,
  ArrowRight,
  ClipboardList,
  Layers,
  Zap,
  Boxes,
  Cog,
  Sparkles,
  FlaskConical,
  Clock,
  Pin,
} from 'lucide-react';
import { TOOLS } from '../data';
import type { Category, Tool } from '../types';
import { useApp } from '../context/AppContext';
import { SparkBenchLogo } from '../components/SparkBenchLogo';
import { ToolCard } from '../components/ToolCard';
import { parseInchFraction, formatNearestFraction } from '../lib/formulas';

interface HomeProps {
  onOpenTool: (tool: Tool) => void;
  onJumpToTools: (category: Category, query?: string) => void;
  onOpenJobPad: () => void;
}

const TAPE_PRESETS = ['1 1/2', '3 5/16', '4 3/4', '5 7/8'];

export const Home: React.FC<HomeProps> = ({ onOpenTool, onJumpToTools, onOpenJobPad }) => {
  const {
    theme,
    toggleTheme,
    unitSystem,
    precision,
    pinnedIds,
    togglePin,
    recentIds,
    jobPadItems,
    showDevLab,
    setShowDevLab,
  } = useApp();

  const [tapeInput, setTapeInput] = useState('3 5/16');

  const parsedInches = useMemo(() => parseInchFraction(tapeInput), [tapeInput]);
  const tapeMm = parsedInches !== null ? parsedInches * 25.4 : null;
  const clampedIn = parsedInches !== null ? Math.max(0, Math.min(6, parsedInches)) : 0;
  const bladeX = 28 + (clampedIn / 6) * 224;

  const pinnedTools = useMemo(
    () => pinnedIds.map((id) => TOOLS.find((t) => t.id === id)).filter((t): t is Tool => Boolean(t)),
    [pinnedIds]
  );

  const recentTools = useMemo(
    () =>
      recentIds
        .map((id) => TOOLS.find((t) => t.id === id))
        .filter((t): t is Tool => Boolean(t) && !pinnedIds.includes(t!.id)),
    [recentIds, pinnedIds]
  );

  const openJobCount = jobPadItems.filter((item) => !item.done).length;

  const diyHighlights = useMemo(
    () =>
      TOOLS.filter(
        (t) =>
          ['ohms-law', 'resistor-code', 'concrete-calc', 'shelf-sag', 'board-foot', 'pwm-calc'].includes(
            t.id
          )
      ),
    []
  );

  const crafts: Array<{
    title: string;
    subtitle: string;
    category: Category;
    icon: React.ComponentType<{ className?: string }>;
    tone: string;
  }> = [
    {
      title: 'Woodshop & Shelving',
      subtitle: 'Shelf sag, board ft, finishes',
      category: 'Woodworking',
      icon: Layers,
      tone: '#92400E',
    },
    {
      title: 'Electronics & Circuits',
      subtitle: 'Ohm’s law, LEDs, PWM, AWG',
      category: 'Electrical',
      icon: Zap,
      tone: '#D95D24',
    },
    {
      title: 'Concrete & Yard',
      subtitle: 'Bags, post holes, slope, beam',
      category: 'Civil',
      icon: Boxes,
      tone: '#1F6E5C',
    },
    {
      title: 'Shop Mechanics',
      subtitle: 'Gears, torque, RPM, springs',
      category: 'Mechanical',
      icon: Cog,
      tone: '#475569',
    },
  ];

  const handleOpenAssistant = () => {
    const aiTool = TOOLS.find((t) => t.id === 'gemini-assistant');
    if (aiTool) onOpenTool(aiTool);
  };

  return (
    <div className="space-y-6 pb-28 lg:pb-12 pt-4">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <SparkBenchLogo size={40} className="shrink-0 lg:hidden" />
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[var(--sb-ink)] leading-none">
              SparkBench
            </h1>
            <p className="text-xs font-medium text-[var(--sb-muted)] mt-1">
              Build Physical. Wire Smart. ·{' '}
              <span className="sb-mono uppercase">
                {unitSystem} · {precision}dp
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenAssistant}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-3 py-2 text-xs font-bold text-[var(--sb-ink)] hover:border-[var(--sb-primary)] transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[var(--sb-primary)]" />
            <span>Shop AI</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'Bench Dark' : 'Daylight Shop'} mode`}
            className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-3 py-2 text-xs font-bold text-[var(--sb-ink)] cursor-pointer"
          >
            {theme === 'light' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-[var(--sb-primary)]" />
                <span>Shop</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[var(--sb-primary)]" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Active Job Pad Banner */}
      <button
        type="button"
        onClick={onOpenJobPad}
        className="w-full rounded-3xl p-4 sm:p-5 text-left flex items-center justify-between gap-4 transition-transform active:scale-[0.99] cursor-pointer shadow-sm"
        style={{ backgroundColor: 'var(--sb-secondary)', color: 'var(--sb-on-secondary)' }}
      >
        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider opacity-90">
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Project Job Pad</span>
          </div>
          <p className="text-base sm:text-lg font-black leading-snug">
            {openJobCount > 0
              ? `${openJobCount} open calculation${openJobCount === 1 ? '' : 's'} & shop note${openJobCount === 1 ? '' : 's'}`
              : 'Collect cuts, bag counts, resistors & notes in one sheet'}
          </p>
          <p className="text-xs opacity-85">Tap Save to Job Pad inside any upgraded tool</p>
        </div>
        <ArrowRight className="w-5 h-5 shrink-0 opacity-90" />
      </button>

      {/* Live Animated Steel Tape-Measure Quick-Bar */}
      <section className="rounded-3xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-4 sm:p-5 sb-grid-bg space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--sb-primary)] sb-mono">
            Quick Tape-Measure ↔ Metric
          </span>
          <span className="text-[11px] font-bold text-[var(--sb-muted)] sb-mono">1/16&quot; snap</span>
        </div>

        <svg
          viewBox="0 0 264 56"
          className="w-full h-auto block max-w-2xl"
          role="img"
          aria-label="Interactive steel tape measure blade"
        >
          <rect x="8" y="14" width="248" height="36" rx="4" fill="#FACC15" stroke="#A16207" strokeWidth="1.5" />
          <rect x="8" y="14" width="12" height="36" rx="2" fill="#94A3B8" stroke="#334155" />
          <circle cx="14" cy="24" r="2" fill="#334155" />
          <circle cx="14" cy="40" r="2" fill="#334155" />
          {Array.from({ length: 49 }).map((_, i) => {
            const x = 28 + (i / 48) * 224;
            const isInch = i % 8 === 0;
            const isHalf = i % 4 === 0;
            const isQtr = i % 2 === 0;
            const h = isInch ? 18 : isHalf ? 13 : isQtr ? 9 : 6;
            return (
              <g key={i}>
                <line x1={x} y1={14} x2={x} y2={14 + h} stroke="#111827" strokeWidth={isInch ? 1.5 : 0.9} />
                {isInch && (
                  <text
                    x={x}
                    y={44}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="800"
                    fill="#111827"
                    className="sb-mono"
                  >
                    {i / 8}&quot;
                  </text>
                )}
              </g>
            );
          })}
          <g style={{ transition: 'transform 0.25s ease-out', transform: `translateX(${bladeX}px)` }}>
            <line x1="0" y1="6" x2="0" y2="53" stroke="#DC2626" strokeWidth="2.4" />
            <polygon points="-5,3 5,3 0,10" fill="#DC2626" />
          </g>
        </svg>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-center">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={tapeInput}
              onChange={(e) => setTapeInput(e.target.value)}
              placeholder='e.g. 3 5/16"'
              aria-label="Enter inches or fraction"
              className="w-36 rounded-xl border border-[var(--sb-border)] bg-[var(--sb-surface)] px-3 py-2 text-sm font-bold text-[var(--sb-ink)] sb-mono outline-none focus:border-[var(--sb-primary)]"
            />
            <div className="flex flex-wrap gap-1.5">
              {TAPE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTapeInput(preset)}
                  className="rounded-lg border border-[var(--sb-border)] bg-[var(--sb-surface)] px-2.5 py-1.5 text-xs font-bold text-[var(--sb-ink)] sb-mono hover:border-[var(--sb-primary)] cursor-pointer"
                >
                  {preset}&quot;
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[var(--sb-surface)] border border-[var(--sb-border)] px-4 py-2 text-right">
            <p className="text-lg font-black sb-mono text-[var(--sb-primary)] leading-tight">
              {tapeMm !== null ? `${tapeMm.toFixed(Math.min(2, precision))} mm` : '—'}
            </p>
            <p className="text-[11px] font-semibold sb-mono text-[var(--sb-muted)]">
              {parsedInches !== null
                ? `${formatNearestFraction(parsedInches, 16)} · ${parsedInches.toFixed(3)}"`
                : 'Try "3 5/16"'}
            </p>
          </div>
        </div>
      </section>

      {/* What Are You Building? */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-black uppercase tracking-[0.18em] text-[var(--sb-muted)]">
            What Are You Building?
          </h2>
          <button
            type="button"
            onClick={() => onJumpToTools('All')}
            className="text-xs font-bold text-[var(--sb-primary)] hover:underline cursor-pointer"
          >
            Browse all {TOOLS.length} tools →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {crafts.map((craft) => {
            const Icon = craft.icon;
            return (
              <button
                key={craft.title}
                type="button"
                onClick={() => onJumpToTools(craft.category)}
                className="rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-4 text-left hover:border-[var(--sb-primary)] transition-all cursor-pointer group"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-transform group-hover:scale-105"
                  style={{ backgroundColor: `color-mix(in srgb, ${craft.tone} 14%, transparent)`, color: craft.tone }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-sm font-bold text-[var(--sb-ink)]">{craft.title}</p>
                <p className="text-xs text-[var(--sb-muted)] mt-0.5">{craft.subtitle}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Pinned Favorites */}
      {pinnedTools.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-black uppercase tracking-[0.18em] text-[var(--sb-primary)] flex items-center gap-1.5">
            <Pin className="w-3.5 h-3.5" />
            <span>Pinned on Your Bench</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {pinnedTools.map((tool) => (
              <ToolCard
                key={`pin-${tool.id}`}
                tool={tool}
                isPinned={true}
                onTogglePin={() => togglePin(tool.id)}
                onClick={() => onOpenTool(tool)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Recently Used */}
      {recentTools.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-black uppercase tracking-[0.18em] text-[var(--sb-muted)] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>Recently Used</span>
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-1 hide-scrollbar">
            {recentTools.map((tool) => (
              <ToolCard
                key={`recent-${tool.id}`}
                tool={tool}
                variant="compact"
                isPinned={pinnedIds.includes(tool.id)}
                onTogglePin={() => togglePin(tool.id)}
                onClick={() => onOpenTool(tool)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Flagship DIY & Electronics Essentials */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-black uppercase tracking-[0.18em] text-[var(--sb-muted)]">
            Upgraded Shop Essentials
          </h2>
          <button
            type="button"
            onClick={() => setShowDevLab(!showDevLab)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--sb-border)] px-3 py-1 text-[11px] font-bold cursor-pointer transition-colors"
            style={
              showDevLab
                ? { backgroundColor: 'var(--sb-good-bg)', color: 'var(--sb-good-fg)', borderColor: 'transparent' }
                : { backgroundColor: 'var(--sb-card)', color: 'var(--sb-muted)' }
            }
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>{showDevLab ? 'Dev & AI Lab: On' : 'Show Dev & AI Lab'}</span>
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {diyHighlights.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              isPinned={pinnedIds.includes(tool.id)}
              onTogglePin={() => togglePin(tool.id)}
              onClick={() => onOpenTool(tool)}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
