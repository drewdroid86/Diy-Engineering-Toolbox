import React, { useMemo, useState } from 'react';
import { calcGearRatio, formatNumber } from '../../lib/formulas';
import { useApp } from '../../context/AppContext';
import { FieldInput, ResultBanner, SaveToJobPadButton } from '../ui/ToolPrimitives';

export const GearRatioTool: React.FC = () => {
  const { precision } = useApp();
  const [drive, setDrive] = useState('12');
  const [driven, setDriven] = useState('36');
  const [inputRpm, setInputRpm] = useState('1200');

  const res = useMemo(
    () => calcGearRatio(Number(drive), Number(driven), Number(inputRpm)),
    [drive, driven, inputRpm]
  );

  const driveSec = res ? Math.max(0.45, Math.min(4, 1200 / Math.max(60, Number(inputRpm) || 60))) : 2;
  const drivenSec = res ? driveSec * res.ratio : 2;

  const summary = res
    ? `Gears ${drive}T→${driven}T (${formatNumber(res.ratio, precision)}:1) · ${Math.round(res.outputRpm)} RPM · ${formatNumber(res.torqueMultiplier, precision)}× torque`
    : '';

  return (
    <div className="space-y-5">
      <ResultBanner
        label="Gear Ratio & Torque"
        value={res ? `${formatNumber(res.ratio, precision)}:1` : '—'}
        tone={res ? 'primary' : 'bad'}
        subtitle={
          res
            ? `Output: ${Math.round(res.outputRpm)} RPM · Torque ×${formatNumber(res.torqueMultiplier, precision)}`
            : 'Tooth counts must be greater than 0'
        }
      >
        <div className="pt-3">
          <svg viewBox="0 0 240 84" className="w-full max-w-xs mx-auto h-auto block" role="img" aria-label="Animated meshing gears">
            <g transform="translate(88,42)">
              <g className={res && Number(inputRpm) > 0 ? 'anim-spin' : ''} style={{ animationDuration: `${driveSec.toFixed(2)}s` }}>
                <circle r="22" fill="var(--sb-card)" stroke="var(--sb-primary)" strokeWidth="4" strokeDasharray="6 4" />
                <circle r="16" fill="var(--sb-surface)" stroke="var(--sb-primary)" strokeWidth="1.5" />
                <line x1="-14" y1="0" x2="14" y2="0" stroke="var(--sb-primary)" strokeWidth="2.5" />
                <line x1="0" y1="-14" x2="0" y2="14" stroke="var(--sb-primary)" strokeWidth="2.5" />
                <circle r="4" fill="var(--sb-primary)" />
              </g>
            </g>
            <g transform="translate(148,42)">
              <g
                className={res && Number(inputRpm) > 0 ? 'anim-spin' : ''}
                style={{ animationDuration: `${drivenSec.toFixed(2)}s`, animationDirection: 'reverse' }}
              >
                <circle r="32" fill="var(--sb-card)" stroke="var(--sb-secondary)" strokeWidth="5" strokeDasharray="7 5" />
                <circle r="24" fill="var(--sb-surface)" stroke="var(--sb-secondary)" strokeWidth="1.5" />
                <line x1="-22" y1="0" x2="22" y2="0" stroke="var(--sb-secondary)" strokeWidth="2.5" />
                <line x1="0" y1="-22" x2="0" y2="22" stroke="var(--sb-secondary)" strokeWidth="2.5" />
                <circle r="5" fill="var(--sb-secondary)" />
              </g>
            </g>
            <text x="88" y="80" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="var(--sb-muted)" className="sb-mono">
              {drive || 0}T IN
            </text>
            <text x="148" y="80" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="var(--sb-muted)" className="sb-mono">
              {driven || 0}T OUT
            </text>
          </svg>
        </div>
      </ResultBanner>

      <div className="grid grid-cols-2 gap-3">
        <FieldInput label="Drive Gear Teeth" unit="T" type="number" min="1" step="1" value={drive} onChange={setDrive} />
        <FieldInput label="Driven Gear Teeth" unit="T" type="number" min="1" step="1" value={driven} onChange={setDriven} />
      </div>
      <FieldInput label="Input Speed" unit="RPM" type="number" min="0" step="any" value={inputRpm} onChange={setInputRpm} />

      <SaveToJobPadButton toolId="gear-ratio" toolName="Gear Ratio" category="Mechanical" summary={summary} disabled={!res} />
    </div>
  );
};
