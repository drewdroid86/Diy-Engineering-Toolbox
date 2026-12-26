import React, { useMemo, useState } from 'react';
import { calcBeamLoad, formatNumber } from '../../lib/formulas';
import { useApp } from '../../context/AppContext';
import { FieldInput, ResultBanner, SaveToJobPadButton } from '../ui/ToolPrimitives';

export const BeamLoadTool: React.FC = () => {
  const { precision } = useApp();
  const [load, setLoad] = useState('1000');
  const [span, setSpan] = useState('12');
  const [modE, setModE] = useState('29000000');
  const [momI, setMomI] = useState('100');

  const res = useMemo(
    () => calcBeamLoad(Number(load), Number(span), Number(modE), Number(momI)),
    [load, span, modE, momI]
  );

  const summary = res
    ? `Beam ${span}ft (${load}lb) → ${formatNumber(res.maxMomentFtLb, 0)} ft-lb · ${formatNumber(res.maxDeflectionIn, Math.max(2, precision))}" defl.`
    : '';

  return (
    <div className="space-y-5">
      <ResultBanner
        label="Max Deflection / Moment"
        value={res ? formatNumber(res.maxDeflectionIn, Math.max(2, precision)) : '—'}
        unit={res ? 'in' : undefined}
        tone={res ? 'primary' : 'bad'}
        subtitle={
          res
            ? `Max Bending Moment: ${Math.round(res.maxMomentFtLb).toLocaleString()} ft·lb`
            : 'Span, E, and I must all be greater than 0'
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FieldInput label="Center Point Load" unit="lb" type="number" min="0" step="any" value={load} onChange={setLoad} />
        <FieldInput label="Span Length" unit="ft" type="number" min="0.1" step="any" value={span} onChange={setSpan} />
        <FieldInput label="Elastic Modulus (E)" unit="psi" type="number" min="1" step="any" value={modE} onChange={setModE} />
        <FieldInput label="Moment of Inertia (I)" unit="in⁴" type="number" min="0.01" step="any" value={momI} onChange={setMomI} />
      </div>

      <SaveToJobPadButton toolId="beam-load" toolName="Beam Load" category="Civil" summary={summary} disabled={!res} />
    </div>
  );
};
