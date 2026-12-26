import React, { useMemo, useState } from 'react';
import {
  RESISTOR_COLORS,
  calcLedResistor,
  decodeResistorBands,
  findNearestE24,
  formatNumber,
  formatResistance,
  ohmsToBands4,
} from '../../lib/formulas';
import { FieldInput, ResultBanner, SaveToJobPadButton, SegmentedControl } from '../ui/ToolPrimitives';

type Mode = 'decode' | 'reverse' | 'led';

const LED_PRESETS = [
  { id: 'red', label: 'Red', vf: 2.0, hex: '#EF4444' },
  { id: 'green', label: 'Green', vf: 2.2, hex: '#22C55E' },
  { id: 'yellow', label: 'Yellow', vf: 2.1, hex: '#EAB308' },
  { id: 'blue', label: 'Blue', vf: 3.2, hex: '#3B82F6' },
  { id: 'white', label: 'White', vf: 3.2, hex: '#E2E8F0' },
];

export const ResistorCodeTool: React.FC = () => {
  const [mode, setMode] = useState<Mode>('led');
  const [bandCount, setBandCount] = useState<4 | 5>(4);
  const [b1, setB1] = useState('brown');
  const [b2, setB2] = useState('black');
  const [b3, setB3] = useState('black');
  const [mult, setMult] = useState('red');
  const [tol, setTol] = useState('gold');

  // Reverse lookup
  const [targetOhms, setTargetOhms] = useState('470');

  // LED solver
  const [supplyV, setSupplyV] = useState('5');
  const [ledColor, setLedColor] = useState('green');
  const [currentMa, setCurrentMa] = useState('20');

  const decoded = useMemo(
    () => decodeResistorBands({ b1, b2, b3, mult, tol, mode: bandCount }),
    [b1, b2, b3, mult, tol, bandCount]
  );

  const reverseE24 = useMemo(() => {
    const val = Number(targetOhms);
    if (!Number.isFinite(val) || val <= 0) return null;
    const e24 = findNearestE24(val);
    return { e24, bands: ohmsToBands4(e24) };
  }, [targetOhms]);

  const activeLed = LED_PRESETS.find((l) => l.id === ledColor) ?? LED_PRESETS[1];
  const ledCalc = useMemo(
    () => calcLedResistor(Number(supplyV), activeLed.vf, Number(currentMa)),
    [supplyV, activeLed.vf, currentMa]
  );

  const digitColors = Object.keys(RESISTOR_COLORS).filter((c) => RESISTOR_COLORS[c].val >= 0);
  const tolColors = Object.keys(RESISTOR_COLORS).filter((c) => RESISTOR_COLORS[c].tol !== undefined);

  const renderAxialResistor = (bands: string[]) => (
    <svg viewBox="0 0 240 48" className="w-full max-w-[240px] mx-auto h-auto block" role="img" aria-label="Resistor color band diagram">
      <line x1="8" y1="24" x2="232" y2="24" stroke="#94A3B8" strokeWidth="4" />
      <rect x="44" y="8" width="152" height="32" rx="12" fill="#E8CFA6" stroke="#9A7B4F" strokeWidth="1.5" />
      {bands.map((col, idx) => {
        const isTol = idx === bands.length - 1;
        const x = isTol ? 168 : 66 + idx * (bands.length === 5 ? 21 : 25);
        return (
          <rect
            key={`${col}-${idx}`}
            x={x}
            y="8"
            width="11"
            height="32"
            fill={RESISTOR_COLORS[col]?.hex ?? '#000'}
            stroke="#00000022"
          />
        );
      })}
    </svg>
  );

  return (
    <div className="space-y-5">
      <SegmentedControl
        value={mode}
        onChange={setMode}
        options={[
          { value: 'led', label: 'LED Solver' },
          { value: 'decode', label: 'Decode Bands' },
          { value: 'reverse', label: 'Value → E24' },
        ]}
      />

      {mode === 'led' && (
        <>
          <ResultBanner
            label="Recommended E24 Resistor"
            value={'error' in ledCalc ? '—' : formatResistance(ledCalc.e24Ohms)}
            tone={'error' in ledCalc ? 'bad' : 'good'}
            subtitle={
              'error' in ledCalc
                ? ledCalc.error
                : `Exact ${formatNumber(ledCalc.exactOhms, 1)} Ω · ${formatNumber(ledCalc.watts * 1000, 0)} mW (${ledCalc.recommendedWattRating})`
            }
          >
            <div className="pt-2">
              <svg viewBox="0 0 280 96" className="w-full max-w-sm mx-auto h-auto block" role="img" aria-label="Animated LED resistor circuit">
                <rect x="26" y="22" width="228" height="58" rx="12" fill="none" stroke="var(--sb-muted)" strokeWidth="2.5" opacity="0.35" />
                {!('error' in ledCalc) && (
                  <rect x="26" y="22" width="228" height="58" rx="12" fill="none" stroke="var(--sb-primary)" strokeWidth="2.5" className="anim-flow-fast" />
                )}
                <rect x="10" y="34" width="34" height="34" rx="6" fill="var(--sb-card)" stroke="var(--sb-border)" strokeWidth="1.5" />
                <text x="27" y="54" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="var(--sb-ink)" className="sb-mono">
                  {supplyV || 0}V
                </text>
                {/* Inline Resistor */}
                <rect x="96" y="12" width="88" height="22" rx="8" fill="#E8CFA6" stroke="#9A7B4F" strokeWidth="1.2" />
                {(!('error' in ledCalc) ? ledCalc.bands : ['black', 'black', 'black', 'gold']).map((c, i) => (
                  <rect key={i} x={i === 3 ? 164 : 112 + i * 15} y="12" width="8" height="22" fill={RESISTOR_COLORS[c]?.hex ?? '#000'} />
                ))}
                {/* Glowing LED */}
                <g transform="translate(254,51)">
                  {!('error' in ledCalc) && <circle r="20" fill={activeLed.hex} className="anim-glow" />}
                  <circle r="11" fill={'error' in ledCalc ? '#475569' : activeLed.hex} stroke="#1E293B" strokeWidth="1.6" />
                  <ellipse cx="-3.5" cy="-3.5" rx="3" ry="2" fill="#FFFFFF" opacity="0.6" />
                </g>
              </svg>
            </div>
          </ResultBanner>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {['3.3', '5', '9', '12', '24'].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setSupplyV(v)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold sb-mono border cursor-pointer"
                  style={
                    supplyV === v
                      ? { backgroundColor: 'var(--sb-primary)', color: 'var(--sb-on-primary)', borderColor: 'var(--sb-primary)' }
                      : { backgroundColor: 'var(--sb-card)', color: 'var(--sb-ink)', borderColor: 'var(--sb-border)' }
                  }
                >
                  {v}V
                </button>
              ))}
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {LED_PRESETS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLedColor(l.id)}
                  className="rounded-xl border py-2 px-1 flex flex-col items-center gap-1 cursor-pointer text-[11px] font-bold"
                  style={{
                    backgroundColor: ledColor === l.id ? 'var(--sb-surface)' : 'var(--sb-card)',
                    borderColor: ledColor === l.id ? 'var(--sb-primary)' : 'var(--sb-border)',
                    color: 'var(--sb-ink)',
                  }}
                >
                  <span className="w-4 h-4 rounded-full border border-black/25" style={{ backgroundColor: l.hex }} />
                  <span>{l.label}</span>
                  <span className="text-[10px] sb-mono text-[var(--sb-muted)]">{l.vf}V</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FieldInput label="Supply Voltage" unit="V" type="number" step="any" value={supplyV} onChange={setSupplyV} />
              <FieldInput label="LED Current" unit="mA" type="number" step="any" min="1" value={currentMa} onChange={setCurrentMa} />
            </div>
          </div>

          <SaveToJobPadButton
            toolId="resistor-code"
            toolName="Resistor & LED Calc"
            category="Electrical"
            summary={
              'error' in ledCalc
                ? ''
                : `${activeLed.label} LED (${supplyV}V @ ${currentMa}mA): ${formatResistance(ledCalc.e24Ohms)} ${ledCalc.recommendedWattRating}`
            }
            disabled={'error' in ledCalc}
          />
        </>
      )}

      {mode === 'decode' && (
        <>
          <ResultBanner
            label="Resistance Value"
            value={decoded.formatted}
            subtitle={`±${decoded.tolerancePct}% tolerance · ${bandCount}-band axial`}
          >
            <div className="pt-2">
              {renderAxialResistor(bandCount === 5 ? [b1, b2, b3, mult, tol] : [b1, b2, mult, tol])}
            </div>
          </ResultBanner>

          <SegmentedControl
            value={String(bandCount)}
            onChange={(v) => setBandCount(v === '5' ? 5 : 4)}
            options={[
              { value: '4', label: '4-Band Standard' },
              { value: '5', label: '5-Band Precision' },
            ]}
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: 'Band 1', val: b1, set: setB1, opts: digitColors },
              { label: 'Band 2', val: b2, set: setB2, opts: digitColors },
              ...(bandCount === 5 ? [{ label: 'Band 3', val: b3, set: setB3, opts: digitColors }] : []),
              { label: 'Multiplier', val: mult, set: setMult, opts: Object.keys(RESISTOR_COLORS) },
              { label: 'Tolerance', val: tol, set: setTol, opts: tolColors },
            ].map((field) => (
              <label key={field.label} className="block space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--sb-muted)] px-1">{field.label}</span>
                <select
                  value={field.val}
                  onChange={(e) => field.set(e.target.value)}
                  className="w-full rounded-xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-3 py-2.5 text-sm font-semibold text-[var(--sb-ink)] capitalize"
                >
                  {field.opts.map((c) => (
                    <option key={c} value={c}>
                      {RESISTOR_COLORS[c].label}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          <SaveToJobPadButton
            toolId="resistor-code"
            toolName="Resistor & LED Calc"
            category="Electrical"
            summary={`Resistor: ${decoded.formatted} ±${decoded.tolerancePct}%`}
          />
        </>
      )}

      {mode === 'reverse' && (
        <>
          <ResultBanner
            label="Nearest E24 Value"
            value={reverseE24 ? formatResistance(reverseE24.e24) : '—'}
            subtitle={reverseE24 ? `Color bands: ${reverseE24.bands.join(' · ')}` : 'Enter positive resistance in ohms'}
          >
            <div className="pt-2">
              {renderAxialResistor(reverseE24 ? reverseE24.bands : ['black', 'black', 'black', 'gold'])}
            </div>
          </ResultBanner>

          <FieldInput
            label="Target Resistance"
            unit="Ω"
            type="number"
            min="1"
            step="any"
            value={targetOhms}
            onChange={setTargetOhms}
            placeholder="e.g. 470, 2200, 10000"
          />

          <div className="flex flex-wrap gap-1.5">
            {['220', '330', '470', '1000', '4700', '10000'].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setTargetOhms(v)}
                className="rounded-xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-3 py-1.5 text-xs font-bold sb-mono text-[var(--sb-ink)] hover:border-[var(--sb-primary)] cursor-pointer"
              >
                {formatResistance(Number(v))}
              </button>
            ))}
          </div>

          <SaveToJobPadButton
            toolId="resistor-code"
            toolName="Resistor & LED Calc"
            category="Electrical"
            summary={reverseE24 ? `E24 ${formatResistance(reverseE24.e24)} (${reverseE24.bands.join('-')})` : ''}
            disabled={!reverseE24}
          />
        </>
      )}
    </div>
  );
};
