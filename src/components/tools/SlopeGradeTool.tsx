import React, { useMemo, useState } from 'react';
import { calcSlope, formatNumber } from '../../lib/formulas';
import { useApp } from '../../context/AppContext';
import { FieldInput, ResultBanner, SaveToJobPadButton, StatusBadge } from '../ui/ToolPrimitives';

export const SlopeGradeTool: React.FC = () => {
  const { precision } = useApp();
  const [rise, setRise] = useState('1');
  const [run, setRun] = useState('12');

  const slope = useMemo(() => calcSlope(Number(rise), Number(run)), [rise, run]);

  // Properly normalized non-clipping SVG triangle inside [26..214] x [16..80]
  const maxW = 160;
  const maxH = 56;
  const rVal = Math.max(0, Number(rise) || 0);
  const nVal = Math.max(0.001, Number(run) || 1);
  const scale = Math.min(maxW / nVal, maxH / Math.max(rVal, 0.001));
  const triW = Math.max(24, Math.min(maxW, nVal * scale));
  const triH = Math.max(0, Math.min(maxH, rVal * scale));
  const x0 = 40;
  const y0 = 76;
  const x1 = x0 + triW;
  const y1 = y0 - triH;

  const summary = slope
    ? `Rise ${rise} / Run ${run} → ${formatNumber(slope.angleDeg, precision)}° · ${formatNumber(slope.gradePct, precision)}% grade (${formatNumber(slope.pitchPer12, 1)}:12 pitch)`
    : '';

  return (
    <div className="space-y-5">
      <ResultBanner
        label="Slope & Roof Pitch"
        value={slope ? `${formatNumber(slope.angleDeg, precision)}°` : '—'}
        unit={slope ? `/ ${formatNumber(slope.gradePct, precision)}%` : undefined}
        tone={!slope ? 'bad' : 'primary'}
        subtitle={
          slope
            ? `Roof Pitch ${formatNumber(slope.pitchPer12, 1)}:12 · Hypotenuse ${formatNumber(slope.hypotenuse, precision)}`
            : 'Run must be greater than 0 and Rise non-negative'
        }
      >
        {slope && (
          <div className="pt-2">
            <StatusBadge tone={slope.adaCompliant ? 'good' : 'neutral'}>
              {slope.adaCompliant ? 'ADA Ramp Compliant (≤ 1:12)' : 'Exceeds ADA Ramp Ratio (> 1:12)'}
            </StatusBadge>
          </div>
        )}

        <div className="pt-3">
          <svg viewBox="0 0 240 94" className="w-full max-w-sm mx-auto h-auto block" role="img" aria-label="Dynamic non-clipping slope triangle">
            <polygon
              points={`${x0},${y0} ${x1},${y0} ${x1},${y1}`}
              fill="color-mix(in srgb, var(--sb-primary) 14%, transparent)"
              stroke="var(--sb-border)"
              strokeWidth="1.2"
            />
            <line x1={x0} y1={y0} x2={x1} y2={y1} stroke="var(--sb-primary)" strokeWidth="3.2" strokeLinecap="round" />
            <line x1={x0} y1={y0} x2={x1} y2={y0} stroke="var(--sb-secondary)" strokeWidth="2.2" />
            <line x1={x1} y1={y0} x2={x1} y2={y1} stroke="var(--sb-muted)" strokeWidth="1.5" strokeDasharray="3 3" />
            <text x={(x0 + x1) / 2} y={y0 + 13} textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--sb-muted)" className="sb-mono">
              Run: {run || 0}
            </text>
            <text x={x1 + 6} y={(y0 + y1) / 2 + 3} fontSize="9" fontWeight="700" fill="var(--sb-ink)" className="sb-mono">
              {rise || 0}
            </text>
          </svg>
        </div>
      </ResultBanner>

      <div className="flex flex-wrap gap-1.5">
        {[
          { label: '1:12 ADA Ramp', r: '1', n: '12' },
          { label: '1/4":ft Drain', r: '0.25', n: '12' },
          { label: '4:12 Roof', r: '4', n: '12' },
          { label: '45° Miter', r: '12', n: '12' },
        ].map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setRise(p.r);
              setRun(p.n);
            }}
            className="rounded-xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-3 py-1.5 text-xs font-bold text-[var(--sb-ink)] hover:border-[var(--sb-primary)] cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FieldInput label="Rise" type="number" min="0" step="any" value={rise} onChange={setRise} />
        <FieldInput label="Run" type="number" min="0.01" step="any" value={run} onChange={setRun} />
      </div>

      <SaveToJobPadButton
        toolId="slope-grade"
        toolName="Slope & Pitch"
        category="Civil"
        summary={summary}
        disabled={!summary}
      />
    </div>
  );
};
