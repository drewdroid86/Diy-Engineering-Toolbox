import React, { useMemo, useState } from 'react';
import { calcFlowRate, formatNumber } from '../../lib/formulas';
import { useApp } from '../../context/AppContext';
import { FieldInput, ResultBanner } from '../ui/ToolPrimitives';

export const FlowRateTool: React.FC = () => {
  const { precision, unitSystem } = useApp();
  const isMetric = unitSystem === 'metric';

  const [diameter, setDiameter] = useState(isMetric ? '50' : '2');
  const [velocity, setVelocity] = useState(isMetric ? '1.5' : '5');

  const res = useMemo(() => {
    const diaIn = isMetric ? Number(diameter) / 25.4 : Number(diameter);
    const velFps = isMetric ? Number(velocity) * 3.28084 : Number(velocity);
    return calcFlowRate(diaIn, velFps);
  }, [diameter, velocity, isMetric]);

  return (
    <div className="space-y-5">
      <ResultBanner
        label="Pipe Flow Rate"
        value={res ? formatNumber(isMetric ? res.flowLpm : res.flowGpm, precision) : '—'}
        unit={res ? (isMetric ? 'L/min' : 'GPM') : undefined}
        tone={res ? 'primary' : 'bad'}
        subtitle={
          res
            ? `${formatNumber(res.flowGpm, precision)} GPM · ${formatNumber(res.flowLpm, precision)} L/min · ${formatNumber(res.flowCfs, 3)} ft³/s`
            : 'Pipe inner diameter must be greater than 0'
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FieldInput label="Inner Diameter" unit={isMetric ? 'mm' : 'in'} type="number" min="0.1" step="any" value={diameter} onChange={setDiameter} />
        <FieldInput label="Flow Velocity" unit={isMetric ? 'm/s' : 'ft/s'} type="number" min="0" step="any" value={velocity} onChange={setVelocity} />
      </div>
    </div>
  );
};
