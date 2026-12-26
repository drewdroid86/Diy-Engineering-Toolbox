import React, { useMemo, useState } from 'react';
import { calcSpringRate, formatNumber } from '../../lib/formulas';
import { useApp } from '../../context/AppContext';
import { FieldInput, ResultBanner } from '../ui/ToolPrimitives';

export const SpringRateTool: React.FC = () => {
  const { unitSystem, precision } = useApp();
  const isMetric = unitSystem === 'metric';

  const [wire, setWire] = useState(isMetric ? '2' : '0.08');
  const [outer, setOuter] = useState(isMetric ? '20' : '0.8');
  const [active, setActive] = useState('8');

  const res = useMemo(() => {
    const wireIn = isMetric ? Number(wire) / 25.4 : Number(wire);
    const outerIn = isMetric ? Number(outer) / 25.4 : Number(outer);
    return calcSpringRate(wireIn, outerIn, Number(active));
  }, [wire, outer, active, isMetric]);

  const rateNmm = res ? res.rateLbPerIn / 5.710147 : null;

  return (
    <div className="space-y-5">
      <ResultBanner
        label="Compression Spring Rate"
        value={res ? formatNumber(isMetric ? rateNmm : res.rateLbPerIn, precision) : '—'}
        unit={res ? (isMetric ? 'N/mm' : 'lb/in') : undefined}
        tone={res ? 'primary' : 'bad'}
        subtitle={
          res
            ? `${formatNumber(res.rateLbPerIn, precision)} lb/in · ${formatNumber(rateNmm, precision)} N/mm · Mean Ø ${formatNumber(isMetric ? res.meanDiaIn * 25.4 : res.meanDiaIn, 2)}${isMetric ? 'mm' : '"'}`
            : 'Outer diameter must exceed 2× wire diameter; all inputs > 0'
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <FieldInput label="Wire Diameter" unit={isMetric ? 'mm' : 'in'} type="number" min="0.01" step="any" value={wire} onChange={setWire} />
        <FieldInput label="Outer Coil Ø" unit={isMetric ? 'mm' : 'in'} type="number" min="0.1" step="any" value={outer} onChange={setOuter} />
        <FieldInput label="Active Coils" unit="n" type="number" min="1" step="0.5" value={active} onChange={setActive} />
      </div>
    </div>
  );
};
