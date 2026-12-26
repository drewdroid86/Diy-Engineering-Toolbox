import React, { useMemo, useState } from 'react';
import { calcBoardFoot, formatNumber } from '../../lib/formulas';
import { useApp } from '../../context/AppContext';
import { FieldInput, ResultBanner, SaveToJobPadButton } from '../ui/ToolPrimitives';

const LUMBER_PRESETS = [
  { label: '1×6 (Actual 0.75×5.5)', t: '0.75', w: '5.5' },
  { label: '1×12 (Actual 0.75×11.25)', t: '0.75', w: '11.25' },
  { label: '2×4 (Actual 1.5×3.5)', t: '1.5', w: '3.5' },
  { label: '4/4 Rough (1×6)', t: '1', w: '6' },
];

export const BoardFootTool: React.FC = () => {
  const { precision } = useApp();
  const [thick, setThick] = useState('1');
  const [width, setWidth] = useState('6');
  const [length, setLength] = useState('8');
  const [qty, setQty] = useState('2');
  const [pricePerBf, setPricePerBf] = useState('6.50');

  const calc = useMemo(
    () =>
      calcBoardFoot({
        thickIn: Number(thick),
        widthIn: Number(width),
        lengthFt: Number(length),
        qty: Number(qty),
        pricePerBf: Number(pricePerBf),
      }),
    [thick, width, length, qty, pricePerBf]
  );

  const stackCount = Math.max(1, Math.min(5, Math.round(Number(qty) || 1)));
  const summary =
    calc.boardFeet > 0
      ? `${qty}× (${thick}"×${width}"×${length}') = ${formatNumber(calc.boardFeet, precision)} BF${calc.totalCost > 0 ? ` · ~$${calc.totalCost.toFixed(2)}` : ''}`
      : '';

  return (
    <div className="space-y-5">
      <ResultBanner
        label="Total Board Feet"
        value={formatNumber(calc.boardFeet, precision)}
        unit="BF"
        subtitle={`${formatNumber(calc.cubicMeters, 4)} m³${calc.totalCost > 0 ? ` · Est. $${calc.totalCost.toFixed(2)}` : ''}`}
      >
        <div className="pt-3">
          <svg viewBox="0 0 240 76" className="w-full max-w-sm mx-auto h-auto block" role="img" aria-label="Stacked lumber boards illustration">
            {Array.from({ length: stackCount }).map((_, idx) => {
              const y = 52 - idx * 8;
              return (
                <g key={idx}>
                  <polygon points={`28,${y} 168,${y} 206,${y - 16} 66,${y - 16}`} fill="#D4A373" stroke="#78350F" strokeWidth="1" />
                  <polygon points={`28,${y} 168,${y} 168,${y + 7} 28,${y + 7}`} fill="#B07D4F" stroke="#78350F" strokeWidth="1" />
                  <polygon points={`168,${y} 206,${y - 16} 206,${y - 9} 168,${y + 7}`} fill="#8D5B32" stroke="#78350F" strokeWidth="1" />
                </g>
              );
            })}
            <text x="120" y="72" textAnchor="middle" fontSize="9" fontWeight="800" fill="var(--sb-muted)" className="sb-mono">
              {qty || 0} board(s) · {formatNumber(calc.boardFeet, precision)} BF
            </text>
          </svg>
        </div>
      </ResultBanner>

      <div className="flex flex-wrap gap-1.5">
        {LUMBER_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setThick(p.t);
              setWidth(p.w);
            }}
            className="rounded-xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--sb-ink)] hover:border-[var(--sb-primary)] cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FieldInput label="Thickness" unit="in" type="number" min="0" step="any" value={thick} onChange={setThick} />
        <FieldInput label="Width" unit="in" type="number" min="0" step="any" value={width} onChange={setWidth} />
        <FieldInput label="Length" unit="ft" type="number" min="0" step="any" value={length} onChange={setLength} />
        <FieldInput label="Quantity" unit="pcs" type="number" min="1" step="1" value={qty} onChange={setQty} />
      </div>

      <FieldInput label="Price per Board Foot (Optional)" unit="$/BF" type="number" min="0" step="0.25" value={pricePerBf} onChange={setPricePerBf} />

      <SaveToJobPadButton
        toolId="board-foot"
        toolName="Board Foot"
        category="Woodworking"
        summary={summary}
        disabled={!summary}
      />
    </div>
  );
};
