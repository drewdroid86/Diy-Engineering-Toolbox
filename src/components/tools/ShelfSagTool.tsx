import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  calcShelfSag,
  formatNumber,
  WOOD_MODULUS_PSI,
  type WoodSpecies,
} from '../../lib/formulas';
import { FieldInput, ResultBanner, SaveToJobPadButton, StatusBadge } from '../ui/ToolPrimitives';

export const ShelfSagTool: React.FC = () => {
  const { unitSystem, precision } = useApp();
  const isMetric = unitSystem === 'metric';

  const [load, setLoad] = useState(isMetric ? '25' : '60');
  const [span, setSpan] = useState(isMetric ? '900' : '36');
  const [thick, setThick] = useState(isMetric ? '19' : '0.75');
  const [depth, setDepth] = useState(isMetric ? '285' : '11.25');
  const [species, setSpecies] = useState<WoodSpecies>('pine');

  const calc = useMemo(() => {
    const loadLb = isMetric ? Number(load) * 2.20462 : Number(load);
    const spanIn = isMetric ? Number(span) / 25.4 : Number(span);
    const thickIn = isMetric ? Number(thick) / 25.4 : Number(thick);
    const depthIn = isMetric ? Number(depth) / 25.4 : Number(depth);
    return calcShelfSag({ loadLb, spanIn, thickIn, depthIn, species });
  }, [load, span, thick, depth, species, isMetric]);

  const sagDisplay = calc ? (isMetric ? calc.deflectionIn * 25.4 : calc.deflectionIn) : null;
  const maxSafeDisplay = calc ? (isMetric ? calc.maxSafeIn * 25.4 : calc.maxSafeIn) : null;
  const tone = !calc ? 'bad' : calc.status === 'safe' ? 'good' : calc.status === 'borderline' ? 'warn' : 'bad';
  const sagCurve = calc ? Math.min(24, calc.deflectionIn * 240) : 0;
  const loadLbForBlocks = isMetric ? Number(load) * 2.20462 : Number(load);
  const blockCount = Math.max(1, Math.min(6, Math.round((Number(loadLbForBlocks) || 0) / 30)));
  const strokeColor =
    !calc ? 'var(--sb-bad-fg)' : calc.status === 'safe' ? 'var(--sb-good-fg)' : calc.status === 'borderline' ? 'var(--sb-warn-fg)' : 'var(--sb-bad-fg)';

  const summary =
    calc && sagDisplay !== null
      ? `${span}${isMetric ? 'mm' : '"'} ${species} shelf (${load}${isMetric ? 'kg' : 'lb'}) → ${formatNumber(sagDisplay, Math.max(2, precision))}${isMetric ? 'mm' : '"'} sag (${calc.status.toUpperCase()})`
      : '';

  return (
    <div className="space-y-5">
      <ResultBanner
        label="Estimated Center Sag"
        value={sagDisplay !== null ? formatNumber(sagDisplay, Math.max(2, precision)) : '—'}
        unit={sagDisplay !== null ? (isMetric ? 'mm' : 'in') : undefined}
        tone={tone}
        subtitle={
          calc && maxSafeDisplay !== null
            ? `L/360 target ≤ ${formatNumber(maxSafeDisplay, Math.max(2, precision))} ${isMetric ? 'mm' : 'in'}`
            : 'Enter positive span, thickness, and depth'
        }
      >
        <div className="pt-2">
          <StatusBadge tone={tone}>
            {!calc ? 'Invalid Input' : calc.status === 'safe' ? 'Safe — Minimal Sag' : calc.status === 'borderline' ? 'Borderline' : 'Will Sag Noticeably'}
          </StatusBadge>
        </div>

        {/* Animated Flexing Wood-Grain Shelf Beam */}
        <div className="pt-3">
          <svg viewBox="0 0 240 84" className="w-full max-w-sm mx-auto h-auto block" role="img" aria-label="Animated flexing wooden shelf diagram">
            <path d="M12 42h14v28h-5V47h-9z" fill="var(--sb-muted)" opacity="0.65" />
            <path d="M228 42h-14v28h5V47h9z" fill="var(--sb-muted)" opacity="0.65" />
            <line x1="18" y1="36" x2="222" y2="36" stroke="var(--sb-border)" strokeDasharray="4 3" />
            {Array.from({ length: blockCount }).map((_, idx) => {
              const x = 44 + idx * 27;
              const yOff = sagCurve * Math.sin(((x + 10 - 18) / 204) * Math.PI);
              const h = 14 + (idx % 2) * 5;
              const col = idx % 3 === 0 ? 'var(--sb-primary)' : idx % 3 === 1 ? 'var(--sb-secondary)' : 'var(--sb-accent)';
              return <rect key={idx} x={x} y={36 + yOff - h} width="21" height={h} rx="2.5" fill={col} stroke="var(--sb-card)" />;
            })}
            <path
              d={`M 16 38 Q 120 ${38 + sagCurve} 224 38`}
              fill="none"
              stroke={species === 'walnut' ? '#5D4037' : species === 'mdf' ? '#9CA3AF' : '#B47B44'}
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d={`M 16 38 Q 120 ${38 + sagCurve} 224 38`}
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.8"
              className="anim-flow-slow"
            />
            <text x="120" y="76" textAnchor="middle" fontSize="10" fontWeight="800" fill={strokeColor} className="sb-mono">
              δ = {sagDisplay !== null ? `${formatNumber(sagDisplay, 3)}${isMetric ? 'mm' : '"'}` : '—'}
            </text>
          </svg>
        </div>
      </ResultBanner>

      <div className="grid grid-cols-2 gap-3">
        <FieldInput label="Total Load" unit={isMetric ? 'kg' : 'lbs'} type="number" min="0" step="any" value={load} onChange={setLoad} />
        <FieldInput label="Span" unit={isMetric ? 'mm' : 'in'} type="number" min="1" step="any" value={span} onChange={setSpan} />
        <FieldInput label="Thickness" unit={isMetric ? 'mm' : 'in'} type="number" min="0.1" step="any" value={thick} onChange={setThick} />
        <FieldInput label="Depth" unit={isMetric ? 'mm' : 'in'} type="number" min="1" step="any" value={depth} onChange={setDepth} />
      </div>

      <label className="block space-y-1.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--sb-muted)] px-1">
          Wood Species
        </span>
        <select
          value={species}
          onChange={(e) => setSpecies(e.target.value as WoodSpecies)}
          className="w-full rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-4 py-3 text-sm font-bold text-[var(--sb-ink)] capitalize outline-none focus:border-[var(--sb-primary)]"
        >
          {(Object.keys(WOOD_MODULUS_PSI) as WoodSpecies[]).map((sp) => (
            <option key={sp} value={sp}>
              {sp.charAt(0).toUpperCase() + sp.slice(1)} (E = {(WOOD_MODULUS_PSI[sp] / 1_000_000).toFixed(1)}M psi)
            </option>
          ))}
        </select>
      </label>

      <SaveToJobPadButton
        toolId="shelf-sag"
        toolName="Shelf Sag"
        category="Woodworking"
        summary={summary}
        disabled={!summary}
      />
    </div>
  );
};
