import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { calcConcrete, formatNumber } from '../../lib/formulas';
import { FieldInput, ResultBanner, SaveToJobPadButton, SegmentedControl } from '../ui/ToolPrimitives';

export const ConcreteCalcTool: React.FC = () => {
  const { precision, unitSystem } = useApp();
  const isMetric = unitSystem === 'metric';

  const [mode, setMode] = useState<'slab' | 'post'>('slab');
  const [length, setLength] = useState(isMetric ? '3' : '10');
  const [width, setWidth] = useState(isMetric ? '2.5' : '8');
  const [depth, setDepth] = useState(isMetric ? '100' : '4');
  const [postDia, setPostDia] = useState(isMetric ? '250' : '10');
  const [postDepth, setPostDepth] = useState(isMetric ? '750' : '30');
  const [postCount, setPostCount] = useState('4');
  const [bagSize, setBagSize] = useState<40 | 60 | 80>(60);
  const [includeWaste, setIncludeWaste] = useState(true);

  const calc = useMemo(() => {
    return calcConcrete({
      mode,
      lengthFt: isMetric ? Number(length) * 3.28084 : Number(length),
      widthFt: isMetric ? Number(width) * 3.28084 : Number(width),
      depthIn: isMetric ? Number(depth) / 25.4 : Number(depth),
      postDiaIn: isMetric ? Number(postDia) / 25.4 : Number(postDia),
      postDepthIn: isMetric ? Number(postDepth) / 25.4 : Number(postDepth),
      postCount: Number(postCount),
      bagSizeLb: bagSize,
      includeWaste,
    });
  }, [mode, length, width, depth, postDia, postDepth, postCount, bagSize, includeWaste, isMetric]);

  const holeCnt = Math.max(1, Math.min(6, Math.round(Number(postCount) || 1)));
  const fillH = Math.min(34, Math.max(8, mode === 'slab' ? (isMetric ? Number(depth) / 25.4 : Number(depth)) * 4 : (isMetric ? Number(postDepth) / 25.4 : Number(postDepth)) * 0.7));

  const summary =
    calc.bags > 0
      ? mode === 'slab'
        ? `Concrete Slab (${length}×${width}${isMetric ? 'm' : 'ft'} × ${depth}${isMetric ? 'mm' : '"'}): ${calc.bags} × ${bagSize}lb bags (${formatNumber(isMetric ? calc.cubicMeters : calc.cubicYards, precision)} ${isMetric ? 'm³' : 'yd³'})`
        : `${postCount}× Post Holes (${postDia}${isMetric ? 'mm' : '"'}Ø × ${postDepth}${isMetric ? 'mm' : '"'}): ${calc.bags} × ${bagSize}lb bags`
      : '';

  return (
    <div className="space-y-5">
      <SegmentedControl
        value={mode}
        onChange={setMode}
        options={[
          { value: 'slab', label: 'Slab / Patio' },
          { value: 'post', label: 'Post Holes' },
        ]}
      />

      <ResultBanner
        label={`Total ${bagSize} lb Bags Needed`}
        value={calc.bags}
        unit="bags"
        subtitle={`${formatNumber(calc.cubicYards, precision)} yd³ · ${formatNumber(calc.cubicMeters, precision)} m³ · ${formatNumber(calc.cubicFeet, 1)} ft³${includeWaste ? ' (incl. +10% waste)' : ''}`}
      >
        <div className="pt-3">
          <svg viewBox="0 0 240 84" className="w-full max-w-sm mx-auto h-auto block" role="img" aria-label="Concrete cutaway diagram">
            {mode === 'slab' ? (
              <>
                <polygon points="34,34 120,12 206,34 120,56" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
                <polygon points={`34,34 120,56 120,${56 + fillH * 0.55} 34,${34 + fillH * 0.55}`} fill="#94A3B8" />
                <polygon points={`206,34 120,56 120,${56 + fillH * 0.55} 206,${34 + fillH * 0.55}`} fill="#64748B" />
                <path d="M62 27 L148 49 M90 20 L176 42 M62 41 L148 19 M90 48 L176 26" stroke="#D97706" strokeWidth="1.2" opacity="0.7" />
              </>
            ) : (
              <>
                <line x1="12" y1="30" x2="228" y2="30" stroke="#1F6E5C" strokeWidth="2.5" />
                {Array.from({ length: holeCnt }).map((_, i) => {
                  const cx = (240 / (holeCnt + 1)) * (i + 1);
                  return (
                    <g key={i}>
                      <rect x={cx - 12} y="30" width="24" height={fillH} rx="2" fill="#94A3B8" stroke="#475569" />
                      <rect x={cx - 4.5} y="10" width="9" height={fillH + 16} rx="1" fill="#B47B44" stroke="#78350F" />
                    </g>
                  );
                })}
              </>
            )}
            <text x="120" y="79" textAnchor="middle" fontSize="9" fontWeight="800" fill="var(--sb-ink)" className="sb-mono">
              {calc.bags} × {bagSize} lb {includeWaste ? '(+10%)' : ''}
            </text>
          </svg>
        </div>
      </ResultBanner>

      {mode === 'slab' ? (
        <div className="grid grid-cols-3 gap-3">
          <FieldInput label="Length" unit={isMetric ? 'm' : 'ft'} type="number" min="0" step="any" value={length} onChange={setLength} />
          <FieldInput label="Width" unit={isMetric ? 'm' : 'ft'} type="number" min="0" step="any" value={width} onChange={setWidth} />
          <FieldInput label="Depth" unit={isMetric ? 'mm' : 'in'} type="number" min="0" step="any" value={depth} onChange={setDepth} />
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          <FieldInput label="Diameter" unit={isMetric ? 'mm' : 'in'} type="number" min="1" step="any" value={postDia} onChange={setPostDia} />
          <FieldInput label="Depth" unit={isMetric ? 'mm' : 'in'} type="number" min="1" step="any" value={postDepth} onChange={setPostDepth} />
          <FieldInput label="Holes" unit="qty" type="number" min="1" step="1" value={postCount} onChange={setPostCount} />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {([40, 60, 80] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setBagSize(sz)}
              className="rounded-xl border px-3.5 py-2 text-xs font-bold sb-mono cursor-pointer"
              style={
                bagSize === sz
                  ? { backgroundColor: 'var(--sb-primary)', color: 'var(--sb-on-primary)', borderColor: 'var(--sb-primary)' }
                  : { backgroundColor: 'var(--sb-card)', color: 'var(--sb-ink)', borderColor: 'var(--sb-border)' }
              }
            >
              {sz} lb
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-bold text-[var(--sb-ink)] cursor-pointer rounded-xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-3 py-2">
          <input
            type="checkbox"
            checked={includeWaste}
            onChange={(e) => setIncludeWaste(e.target.checked)}
            className="accent-[var(--sb-primary)]"
          />
          <span>+10% Waste Buffer</span>
        </label>
      </div>

      <SaveToJobPadButton
        toolId="concrete-calc"
        toolName="Concrete Volume"
        category="Civil"
        summary={summary}
        disabled={!summary}
      />
    </div>
  );
};
