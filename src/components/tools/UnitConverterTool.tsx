import React, { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  convertUnit,
  formatNearestFraction,
  formatNumber,
  parseInchFraction,
  type UnitCategory,
} from '../../lib/formulas';
import { FieldInput, ResultBanner, SaveToJobPadButton, SegmentedControl } from '../ui/ToolPrimitives';

const CATEGORY_UNITS: Record<UnitCategory, string[]> = {
  length: ['in', 'mm', 'cm', 'm', 'ft', 'yd', 'km', 'mi'],
  mass: ['lb', 'kg', 'g', 'oz', 'ton'],
  temp: ['F', 'C', 'K'],
  area: ['ft2', 'm2', 'in2', 'cm2', 'yd2', 'mm2'],
  volume: ['gal', 'L', 'mL', 'ft3', 'in3', 'm3', 'oz_fl'],
  torque: ['Nm', 'ftlbf', 'inlbf', 'kgcm', 'Ncm'],
};

const UNIT_LABELS: Record<string, string> = {
  mm: 'mm',
  cm: 'cm',
  m: 'm',
  km: 'km',
  in: 'in',
  ft: 'ft',
  yd: 'yd',
  mi: 'mi',
  g: 'g',
  kg: 'kg',
  oz: 'oz',
  lb: 'lb',
  ton: 'US ton',
  C: '°C',
  F: '°F',
  K: 'K',
  mm2: 'mm²',
  cm2: 'cm²',
  m2: 'm²',
  in2: 'in²',
  ft2: 'ft²',
  yd2: 'yd²',
  mL: 'mL',
  L: 'L',
  m3: 'm³',
  in3: 'in³',
  ft3: 'ft³',
  gal: 'gal',
  oz_fl: 'fl oz',
  Nm: 'N·m',
  Ncm: 'N·cm',
  kgcm: 'kg·cm',
  ftlbf: 'ft·lbf',
  inlbf: 'in·lbf',
};

export const UnitConverterTool: React.FC = () => {
  const { precision, unitSystem } = useApp();
  const [category, setCategory] = useState<UnitCategory>('length');
  const [fromUnit, setFromUnit] = useState<string>(unitSystem === 'imperial' ? 'in' : 'mm');
  const [toUnit, setToUnit] = useState<string>(unitSystem === 'imperial' ? 'mm' : 'in');
  const [rawValue, setRawValue] = useState<string>(unitSystem === 'imperial' ? '3 5/16' : '84.1');

  const handleCategoryChange = (cat: UnitCategory) => {
    setCategory(cat);
    const list = CATEGORY_UNITS[cat];
    if (unitSystem === 'metric' && list.length >= 2) {
      setFromUnit(list[1]);
      setToUnit(list[0]);
    } else {
      setFromUnit(list[0]);
      setToUnit(list[1] ?? list[0]);
    }
    setRawValue(cat === 'length' && unitSystem === 'imperial' ? '3 5/16' : '1');
  };

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const numericInput = useMemo(() => {
    if (category === 'length' && fromUnit === 'in') {
      return parseInchFraction(rawValue);
    }
    const n = Number(rawValue);
    return rawValue.trim() !== '' && Number.isFinite(n) ? n : null;
  }, [rawValue, category, fromUnit]);

  const result = useMemo(() => {
    if (numericInput === null) return null;
    return convertUnit(numericInput, category, fromUnit, toUnit);
  }, [numericInput, category, fromUnit, toUnit]);

  const inchesForTape = useMemo(() => {
    if (category !== 'length' || numericInput === null) return null;
    if (fromUnit === 'in') return numericInput;
    if (toUnit === 'in' && result !== null) return result;
    return convertUnit(numericInput, 'length', fromUnit, 'in');
  }, [category, numericInput, fromUnit, toUnit, result]);

  const clampedIn = inchesForTape !== null ? Math.max(0, Math.min(6, inchesForTape)) : 0;
  const bladeX = 28 + (clampedIn / 6) * 224;

  const summary =
    numericInput !== null && result !== null
      ? `${rawValue} ${UNIT_LABELS[fromUnit] ?? fromUnit} = ${formatNumber(result, precision)} ${UNIT_LABELS[toUnit] ?? toUnit}`
      : '';

  return (
    <div className="space-y-5">
      <div className="overflow-x-auto hide-scrollbar">
        <SegmentedControl
          value={category}
          onChange={handleCategoryChange}
          options={[
            { value: 'length', label: 'Length' },
            { value: 'mass', label: 'Mass' },
            { value: 'temp', label: 'Temp' },
            { value: 'area', label: 'Area' },
            { value: 'volume', label: 'Vol' },
            { value: 'torque', label: 'Torque' },
          ]}
        />
      </div>

      <ResultBanner
        label="Converted Result"
        value={result !== null ? formatNumber(result, precision) : '—'}
        unit={result !== null ? UNIT_LABELS[toUnit] ?? toUnit : undefined}
        subtitle={
          inchesForTape !== null
            ? `Nearest 1/16": ${formatNearestFraction(inchesForTape, 16)} (${formatNumber(inchesForTape, 3)}")`
            : 'Exact conversion respecting global precision'
        }
      >
        {category === 'length' && (
          <div className="pt-3">
            <svg viewBox="0 0 264 56" className="w-full max-w-md mx-auto h-auto block" role="img" aria-label="Steel tape measure indicator">
              <rect x="8" y="14" width="248" height="36" rx="4" fill="#FACC15" stroke="#A16207" strokeWidth="1.5" />
              <rect x="8" y="14" width="12" height="36" rx="2" fill="#94A3B8" stroke="#334155" />
              {Array.from({ length: 49 }).map((_, i) => {
                const x = 28 + (i / 48) * 224;
                const isInch = i % 8 === 0;
                const isHalf = i % 4 === 0;
                const isQtr = i % 2 === 0;
                const h = isInch ? 18 : isHalf ? 13 : isQtr ? 9 : 6;
                return (
                  <g key={i}>
                    <line x1={x} y1={14} x2={x} y2={14 + h} stroke="#111827" strokeWidth={isInch ? 1.5 : 0.9} />
                    {isInch && (
                      <text x={x} y={44} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#111827" className="sb-mono">
                        {i / 8}&quot;
                      </text>
                    )}
                  </g>
                );
              })}
              <g style={{ transition: 'transform 0.25s ease-out', transform: `translateX(${bladeX}px)` }}>
                <line x1="0" y1="6" x2="0" y2="53" stroke="#DC2626" strokeWidth="2.4" />
                <polygon points="-5,3 5,3 0,10" fill="#DC2626" />
              </g>
            </svg>
          </div>
        )}
      </ResultBanner>

      <FieldInput
        label={category === 'length' && fromUnit === 'in' ? 'Value (fractions allowed, e.g. 3 5/16)' : 'Value to Convert'}
        type={category === 'length' && fromUnit === 'in' ? 'text' : 'number'}
        step="any"
        value={rawValue}
        onChange={setRawValue}
      />

      <div className="grid grid-cols-[1fr_auto_1fr] gap-2.5 items-end">
        <label className="block space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--sb-muted)] px-1">From</span>
          <select
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="w-full rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-3 py-3 text-sm font-bold text-[var(--sb-ink)] sb-mono outline-none focus:border-[var(--sb-primary)]"
          >
            {CATEGORY_UNITS[category].map((u) => (
              <option key={u} value={u}>
                {UNIT_LABELS[u] ?? u}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={handleSwap}
          aria-label="Swap units"
          className="h-[46px] w-[46px] rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-surface)] flex items-center justify-center text-[var(--sb-primary)] hover:border-[var(--sb-primary)] cursor-pointer"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>

        <label className="block space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--sb-muted)] px-1">To</span>
          <select
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="w-full rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-3 py-3 text-sm font-bold text-[var(--sb-ink)] sb-mono outline-none focus:border-[var(--sb-primary)]"
          >
            {CATEGORY_UNITS[category].map((u) => (
              <option key={u} value={u}>
                {UNIT_LABELS[u] ?? u}
              </option>
            ))}
          </select>
        </label>
      </div>

      <SaveToJobPadButton
        toolId="unit-converter"
        toolName="Unit & Tape Converter"
        category="General"
        summary={summary}
        disabled={!summary}
      />
    </div>
  );
};
