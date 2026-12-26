import React, { useMemo, useState } from 'react';
import { convertUnit, formatNumber } from '../../lib/formulas';
import { useApp } from '../../context/AppContext';
import { FieldInput, ResultBanner, SegmentedControl } from '../ui/ToolPrimitives';

export const TorqueCalculatorTool: React.FC = () => {
  const { unitSystem, precision } = useApp();
  const [force, setForce] = useState(unitSystem === 'imperial' ? '20' : '50');
  const [distance, setDistance] = useState(unitSystem === 'imperial' ? '1' : '0.3');
  const [outUnit, setOutUnit] = useState<'Nm' | 'ftlbf' | 'inlbf'>(
    unitSystem === 'imperial' ? 'ftlbf' : 'Nm'
  );

  const result = useMemo(() => {
    const f = Number(force);
    const d = Number(distance);
    if (!Number.isFinite(f) || !Number.isFinite(d) || f < 0 || d < 0) return null;
    const baseNm = unitSystem === 'imperial' ? f * 4.44822 * (d * 0.3048) : f * d;
    return convertUnit(baseNm, 'torque', 'Nm', outUnit);
  }, [force, distance, outUnit, unitSystem]);

  return (
    <div className="space-y-5">
      <ResultBanner
        label="Resulting Torque"
        value={result !== null ? formatNumber(result, precision) : '—'}
        unit={result !== null ? (outUnit === 'Nm' ? 'N·m' : outUnit === 'ftlbf' ? 'ft·lbf' : 'in·lbf') : undefined}
        tone={result !== null ? 'primary' : 'bad'}
        subtitle={`Input mode: ${unitSystem === 'imperial' ? 'lbf × ft' : 'N × m'} (follows Settings)`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FieldInput label="Applied Force" unit={unitSystem === 'imperial' ? 'lbf' : 'N'} type="number" min="0" step="any" value={force} onChange={setForce} />
        <FieldInput label="Lever Arm" unit={unitSystem === 'imperial' ? 'ft' : 'm'} type="number" min="0" step="any" value={distance} onChange={setDistance} />
      </div>

      <SegmentedControl
        value={outUnit}
        onChange={setOutUnit}
        options={[
          { value: 'Nm', label: 'N·m' },
          { value: 'ftlbf', label: 'ft·lbf' },
          { value: 'inlbf', label: 'in·lbf' },
        ]}
      />
    </div>
  );
};
