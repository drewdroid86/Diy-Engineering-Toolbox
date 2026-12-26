import React, { useMemo, useState } from 'react';
import { calcRCCharge, formatNumber } from '../../lib/formulas';
import { useApp } from '../../context/AppContext';
import { FieldInput, ResultBanner } from '../ui/ToolPrimitives';

export const CapacitorCalcTool: React.FC = () => {
  const { precision } = useApp();
  const [r, setR] = useState('1000');
  const [c, setC] = useState('100');

  const res = useMemo(() => calcRCCharge(Number(r), Number(c)), [r, c]);

  return (
    <div className="space-y-5">
      <ResultBanner
        label="Time Constant (τ)"
        value={res ? formatNumber(res.tauSec, Math.max(2, precision)) : '—'}
        unit={res ? 's' : undefined}
        tone={res ? 'primary' : 'bad'}
        subtitle={res ? `Full charge (5τ ≈ 99.3%): ${formatNumber(res.fullChargeSec, Math.max(2, precision))} s` : 'Resistance and capacitance must be > 0'}
      />

      {res && (
        <div className="rounded-3xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-4 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--sb-muted)]">
            Charging Breakdown (1τ – 5τ)
          </p>
          {res.steps.map((step) => (
            <div key={step.mult} className="space-y-1">
              <div className="flex justify-between text-xs sb-mono font-bold">
                <span className="text-[var(--sb-ink)]">
                  {step.mult}τ · {formatNumber(step.sec, Math.max(2, precision))} s
                </span>
                <span className="text-[var(--sb-primary)]">{step.pct.toFixed(1)}%</span>
              </div>
              <div className="h-2 rounded-full bg-[var(--sb-surface)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${step.pct}%`, backgroundColor: 'var(--sb-secondary)' }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FieldInput label="Resistance" unit="Ω" type="number" min="0.1" step="any" value={r} onChange={setR} />
        <FieldInput label="Capacitance" unit="µF" type="number" min="0.001" step="any" value={c} onChange={setC} />
      </div>
    </div>
  );
};
