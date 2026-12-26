import React, { useMemo, useState } from 'react';
import { RefreshCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatNumber, solveOhmsLaw, type OhmsVar } from '../../lib/formulas';
import { FieldInput, ResultBanner, SaveToJobPadButton, StatusBadge } from '../ui/ToolPrimitives';

export const OhmsLawTool: React.FC = () => {
  const { precision } = useApp();
  const [raw, setRaw] = useState<Record<OhmsVar, string>>({ v: '12', i: '0.5', r: '' });
  const [lastTwo, setLastTwo] = useState<OhmsVar[]>(['v', 'i']);

  const parsed = useMemo(
    () => ({
      v: raw.v === '' ? null : Number(raw.v),
      i: raw.i === '' ? null : Number(raw.i),
      r: raw.r === '' ? null : Number(raw.r),
    }),
    [raw]
  );

  const solved = useMemo(() => solveOhmsLaw(parsed, lastTwo), [parsed, lastTwo]);

  const handleChange = (field: OhmsVar, value: string) => {
    setRaw((prev) => ({ ...prev, [field]: value }));
    if (value === '') {
      setLastTwo((prev) => prev.filter((k) => k !== field));
    } else {
      setLastTwo((prev) => [...prev.filter((k) => k !== field), field].slice(-2));
    }
  };

  const reset = () => {
    setRaw({ v: '', i: '', r: '' });
    setLastTwo([]);
  };

  const displayVal = (field: OhmsVar): string => {
    if (lastTwo.includes(field)) return raw[field];
    const v = solved[field];
    return v !== null ? formatNumber(v, precision) : '';
  };

  const currentAmps = solved.i ?? 0;
  const flowClass =
    currentAmps <= 0 ? '' : currentAmps >= 2 ? 'anim-flow-fast' : currentAmps >= 0.3 ? 'anim-flow' : 'anim-flow-slow';

  const summary =
    solved.v !== null && solved.i !== null && solved.r !== null && solved.p !== null
      ? `${formatNumber(solved.v, precision)}V · ${formatNumber(solved.i, precision)}A · ${formatNumber(solved.r, precision)}Ω (${formatNumber(solved.p, precision)}W)`
      : '';

  return (
    <div className="space-y-5">
      <ResultBanner
        label="Power Dissipation"
        value={solved.p !== null ? formatNumber(solved.p, precision) : '—'}
        unit={solved.p !== null ? 'W' : undefined}
        tone={solved.error ? 'bad' : 'primary'}
        subtitle={
          solved.error ? (
            solved.error
          ) : summary ? (
            <span className="sb-mono">{summary}</span>
          ) : (
            'Enter any two values to solve the third & Watts'
          )
        }
      >
        {/* Animated Circuit Flow Loop */}
        <div className="pt-2">
          <svg
            viewBox="0 0 280 86"
            className="w-full max-w-sm mx-auto h-auto block"
            role="img"
            aria-label="Animated Ohm's law circuit loop"
          >
            <rect
              x="28"
              y="18"
              width="224"
              height="52"
              rx="12"
              fill="none"
              stroke="var(--sb-muted)"
              strokeWidth="2.5"
              opacity="0.35"
            />
            {currentAmps > 0 && !solved.error && (
              <rect
                x="28"
                y="18"
                width="224"
                height="52"
                rx="12"
                fill="none"
                stroke="var(--sb-primary)"
                strokeWidth="2.5"
                className={flowClass}
              />
            )}
            {/* Source */}
            <rect x="10" y="29" width="38" height="30" rx="6" fill="var(--sb-card)" stroke="var(--sb-border)" strokeWidth="1.5" />
            <text x="29" y="42" textAnchor="middle" fontSize="9" fontWeight="800" fill="var(--sb-ink)" className="sb-mono">
              {solved.v !== null ? `${formatNumber(solved.v, 1)}V` : 'V'}
            </text>
            <text x="29" y="53" textAnchor="middle" fontSize="7" fill="var(--sb-muted)" className="sb-mono">
              SRC
            </text>
            {/* Load Resistor */}
            <rect x="100" y="9" width="80" height="18" rx="6" fill="var(--sb-card)" stroke="var(--sb-secondary)" strokeWidth="1.5" />
            <text x="140" y="21" textAnchor="middle" fontSize="9" fontWeight="800" fill="var(--sb-secondary)" className="sb-mono">
              {solved.r !== null ? `${formatNumber(solved.r, 1)} Ω` : 'R'}
            </text>
            {/* Current Readout */}
            <rect x="100" y="61" width="80" height="18" rx="6" fill="var(--sb-card)" stroke="var(--sb-border)" />
            <text x="140" y="73" textAnchor="middle" fontSize="9" fontWeight="800" fill="var(--sb-ink)" className="sb-mono">
              {solved.i !== null ? `${formatNumber(solved.i, 2)} A` : 'I'}
            </text>
            {/* Watt Meter */}
            <rect x="232" y="29" width="38" height="30" rx="6" fill="var(--sb-card)" stroke="var(--sb-primary)" strokeWidth="1.5" />
            <text x="251" y="42" textAnchor="middle" fontSize="9" fontWeight="800" fill="var(--sb-primary)" className="sb-mono">
              {solved.p !== null ? `${formatNumber(solved.p, 1)}W` : 'P'}
            </text>
            <text x="251" y="53" textAnchor="middle" fontSize="7" fill="var(--sb-muted)" className="sb-mono">
              PWR
            </text>
          </svg>
        </div>
      </ResultBanner>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[var(--sb-muted)] font-semibold">Solving for:</span>
        <StatusBadge tone="good">
          {lastTwo.length < 2
            ? 'Pick 2 inputs'
            : !lastTwo.includes('v')
            ? 'Voltage (V)'
            : !lastTwo.includes('i')
            ? 'Current (I)'
            : 'Resistance (R)'}
        </StatusBadge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <FieldInput
          label="Voltage"
          unit="V"
          type="number"
          step="any"
          min="0"
          value={displayVal('v')}
          onChange={(val) => handleChange('v', val)}
          placeholder="e.g. 12"
        />
        <FieldInput
          label="Current"
          unit="A"
          type="number"
          step="any"
          min="0"
          value={displayVal('i')}
          onChange={(val) => handleChange('i', val)}
          placeholder="e.g. 0.5"
        />
        <FieldInput
          label="Resistance"
          unit="Ω"
          type="number"
          step="any"
          min="0"
          value={displayVal('r')}
          onChange={(val) => handleChange('r', val)}
          placeholder="e.g. 24"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <SaveToJobPadButton
          toolId="ohms-law"
          toolName="Ohm's Law"
          category="Electrical"
          summary={summary || "Ohm's Law"}
          disabled={!summary || Boolean(solved.error)}
        />
        <button
          type="button"
          onClick={reset}
          className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] py-3 px-4 text-xs font-bold uppercase tracking-wider text-[var(--sb-ink)] hover:border-[var(--sb-primary)] transition-colors cursor-pointer"
        >
          <RefreshCcw className="w-4 h-4" />
          Reset Values
        </button>
      </div>
    </div>
  );
};
