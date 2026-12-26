import React, { useMemo, useState } from 'react';
import { formatNumber } from '../../lib/formulas';
import { useApp } from '../../context/AppContext';
import { FieldInput, ResultBanner, SaveToJobPadButton, StatusBadge } from '../ui/ToolPrimitives';

const AWG_TABLE: Record<string, { diaMm: number; amp: number; ohmPer1000Ft: number }> = {
  '4': { diaMm: 5.189, amp: 60, ohmPer1000Ft: 0.2485 },
  '6': { diaMm: 4.115, amp: 37, ohmPer1000Ft: 0.3951 },
  '8': { diaMm: 3.264, amp: 24, ohmPer1000Ft: 0.6282 },
  '10': { diaMm: 2.588, amp: 15, ohmPer1000Ft: 0.9989 },
  '12': { diaMm: 2.053, amp: 9.3, ohmPer1000Ft: 1.588 },
  '14': { diaMm: 1.628, amp: 5.9, ohmPer1000Ft: 2.525 },
  '16': { diaMm: 1.291, amp: 3.7, ohmPer1000Ft: 4.016 },
  '18': { diaMm: 1.024, amp: 2.3, ohmPer1000Ft: 6.385 },
  '20': { diaMm: 0.812, amp: 1.5, ohmPer1000Ft: 10.15 },
  '22': { diaMm: 0.644, amp: 0.92, ohmPer1000Ft: 16.14 },
  '24': { diaMm: 0.511, amp: 0.577, ohmPer1000Ft: 25.67 },
  '26': { diaMm: 0.405, amp: 0.361, ohmPer1000Ft: 40.81 },
};

export const WireGaugeTool: React.FC = () => {
  const { precision } = useApp();
  const [awg, setAwg] = useState('22');
  const [runFt, setRunFt] = useState('10');
  const [loadAmps, setLoadAmps] = useState('0.8');

  const spec = AWG_TABLE[awg] ?? AWG_TABLE['22'];

  const vDrop = useMemo(() => {
    const ft = Math.max(0, Number(runFt) || 0);
    const amps = Math.max(0, Number(loadAmps) || 0);
    // Round-trip (positive + ground)
    const loopOhms = (spec.ohmPer1000Ft / 1000) * ft * 2;
    return loopOhms * amps;
  }, [runFt, loadAmps, spec.ohmPer1000Ft]);

  const overAmp = (Number(loadAmps) || 0) > spec.amp;

  return (
    <div className="space-y-5">
      <ResultBanner
        label={`AWG ${awg} Max Chassis Ampacity`}
        value={spec.amp}
        unit="A"
        tone={overAmp ? 'bad' : 'primary'}
        subtitle={`Ø ${spec.diaMm} mm · ${spec.ohmPer1000Ft} Ω/1000 ft · Round-trip drop: ${formatNumber(vDrop, precision)} V`}
      >
        <div className="pt-2">
          <StatusBadge tone={overAmp ? 'bad' : 'good'}>
            {overAmp ? `Exceeds ${spec.amp}A Rating — Go Thicker` : 'Within Chassis Rating'}
          </StatusBadge>
        </div>
      </ResultBanner>

      <div className="rounded-3xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-4 space-y-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--sb-muted)]">Select AWG Size</p>
        <div className="flex flex-wrap gap-1.5">
          {Object.keys(AWG_TABLE).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setAwg(g)}
              className="px-3 py-2 rounded-xl text-xs font-bold sb-mono border cursor-pointer"
              style={
                awg === g
                  ? { backgroundColor: 'var(--sb-primary)', color: 'var(--sb-on-primary)', borderColor: 'var(--sb-primary)' }
                  : { backgroundColor: 'var(--sb-surface)', color: 'var(--sb-ink)', borderColor: 'var(--sb-border)' }
              }
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FieldInput label="One-Way Wire Run" unit="ft" type="number" min="0" step="any" value={runFt} onChange={setRunFt} />
        <FieldInput label="Load Current" unit="A" type="number" min="0" step="any" value={loadAmps} onChange={setLoadAmps} />
      </div>

      <SaveToJobPadButton
        toolId="wire-gauge"
        toolName="Wire Gauge"
        category="Electrical"
        summary={`${awg} AWG (${spec.diaMm}mm, max ${spec.amp}A) · ${formatNumber(vDrop, precision)}V drop @ ${loadAmps}A/${runFt}ft`}
      />
    </div>
  );
};
