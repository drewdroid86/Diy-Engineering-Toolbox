import React, { useMemo, useState } from 'react';
import { calcPipeFriction, formatNumber } from '../../lib/formulas';
import { useApp } from '../../context/AppContext';
import { FieldInput, ResultBanner, SaveToJobPadButton } from '../ui/ToolPrimitives';

export const PipeFrictionTool: React.FC = () => {
  const { precision } = useApp();
  const [flow, setFlow] = useState('100');
  const [diameter, setDiameter] = useState('2');
  const [length, setLength] = useState('100');
  const [cFactor, setCFactor] = useState('150');

  const res = useMemo(
    () => calcPipeFriction(Number(flow), Number(diameter), Number(length), Number(cFactor)),
    [flow, diameter, length, cFactor]
  );

  const summary = res
    ? `Pipe ${diameter}"×${length}ft @ ${flow}GPM → ${formatNumber(res.psiLoss, precision)} psi loss (${formatNumber(res.headLossFt, precision)} ft)`
    : '';

  return (
    <div className="space-y-5">
      <ResultBanner
        label="Pressure Drop (Hazen-Williams)"
        value={res ? formatNumber(res.psiLoss, precision) : '—'}
        unit={res ? 'psi' : undefined}
        tone={res ? 'primary' : 'bad'}
        subtitle={res ? `Head Loss: ${formatNumber(res.headLossFt, precision)} ft of water` : 'Diameter and C-Factor must be > 0'}
      />

      <div className="grid grid-cols-2 gap-3">
        <FieldInput label="Flow Rate" unit="GPM" type="number" min="0" step="any" value={flow} onChange={setFlow} />
        <FieldInput label="Inner Diameter" unit="in" type="number" min="0.1" step="any" value={diameter} onChange={setDiameter} />
        <FieldInput label="Pipe Length" unit="ft" type="number" min="0" step="any" value={length} onChange={setLength} />
        <label className="block space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--sb-muted)] px-1">Material C-Factor</span>
          <select
            value={cFactor}
            onChange={(e) => setCFactor(e.target.value)}
            className="w-full rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-3 py-3 text-sm font-bold text-[var(--sb-ink)] outline-none focus:border-[var(--sb-primary)]"
          >
            <option value="150">PVC / Plastic (150)</option>
            <option value="140">New Steel (140)</option>
            <option value="120">Copper (120)</option>
            <option value="100">Cast Iron (100)</option>
          </select>
        </label>
      </div>

      <SaveToJobPadButton toolId="pipe-friction" toolName="Pipe Friction" category="Civil" summary={summary} disabled={!res} />
    </div>
  );
};
