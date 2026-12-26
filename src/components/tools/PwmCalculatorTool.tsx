import React, { useMemo, useState } from 'react';
import { calcPwm, formatNumber } from '../../lib/formulas';
import { useApp } from '../../context/AppContext';
import { FieldInput, ResultBanner, SaveToJobPadButton, StatusBadge } from '../ui/ToolPrimitives';

export const PwmCalculatorTool: React.FC = () => {
  const { precision } = useApp();
  const [freq, setFreq] = useState('50');
  const [duty, setDuty] = useState('7.5');

  const pwm = useMemo(() => calcPwm(Number(freq), Number(duty)), [freq, duty]);

  const highWidth = pwm ? Math.max(4, Math.min(44, (pwm.clampedDuty / 100) * 48)) : 24;
  const wavePts = [0, 48, 96, 144, 192]
    .map((x) => `${x},38 ${x},10 ${x + highWidth},10 ${x + highWidth},38`)
    .join(' ');

  return (
    <div className="space-y-5">
      <ResultBanner
        label="On / Off Timing"
        value={
          pwm
            ? `${formatNumber(pwm.onMs, Math.max(2, precision))} / ${formatNumber(pwm.offMs, Math.max(2, precision))}`
            : '—'
        }
        unit={pwm ? 'ms' : undefined}
        tone={pwm ? 'primary' : 'bad'}
        subtitle={
          pwm
            ? `Period: ${formatNumber(pwm.periodMs, Math.max(2, precision))} ms · Clamped Duty: ${formatNumber(pwm.clampedDuty, 1)}%`
            : 'Frequency must be greater than 0 Hz'
        }
      >
        <div className="pt-3 flex items-center gap-3 justify-center">
          <div className="flex-1 max-w-xs overflow-hidden rounded-xl border border-[var(--sb-border)] bg-[#0F172A] p-1">
            <svg viewBox="0 0 180 48" className="w-full h-11 block" role="img" aria-label="Scrolling PWM oscilloscope waveform">
              <g className={pwm && pwm.clampedDuty > 0 && pwm.clampedDuty < 100 ? 'anim-wave' : ''}>
                <polyline points={`${wavePts} 240,38`} fill="none" stroke="#22D3EE" strokeWidth="2.4" />
              </g>
            </svg>
          </div>

          {pwm?.servoAngleDeg !== null && pwm?.servoAngleDeg !== undefined && (
            <div className="rounded-xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-2 flex flex-col items-center shrink-0">
              <svg viewBox="0 0 56 40" className="w-14 h-9" role="img" aria-label="Servo horn angle preview">
                <rect x="14" y="24" width="28" height="12" rx="3" fill="#334155" />
                <g
                  transform={`translate(28, 24) rotate(${pwm.servoAngleDeg - 90})`}
                  style={{ transition: 'transform 0.2s ease-out' }}
                >
                  <line x1="0" y1="0" x2="0" y2="-19" stroke="var(--sb-primary)" strokeWidth="4" strokeLinecap="round" />
                  <circle r="3.5" fill="var(--sb-card)" stroke="#0F172A" />
                </g>
              </svg>
              <span className="text-[10px] font-bold sb-mono text-[var(--sb-primary)]">
                {Math.round(pwm.servoAngleDeg)}°
              </span>
            </div>
          )}
        </div>
      </ResultBanner>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            setFreq('50');
            setDuty('7.5');
          }}
          className="rounded-xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-3 py-1.5 text-xs font-bold text-[var(--sb-ink)] hover:border-[var(--sb-primary)] cursor-pointer"
        >
          50 Hz Servo (90°)
        </button>
        <button
          type="button"
          onClick={() => {
            setFreq('490');
            setDuty('50');
          }}
          className="rounded-xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-3 py-1.5 text-xs font-bold text-[var(--sb-ink)] hover:border-[var(--sb-primary)] cursor-pointer"
        >
          490 Hz Arduino Uno
        </button>
        <button
          type="button"
          onClick={() => {
            setFreq('5000');
            setDuty('50');
          }}
          className="rounded-xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-3 py-1.5 text-xs font-bold text-[var(--sb-ink)] hover:border-[var(--sb-primary)] cursor-pointer"
        >
          5 kHz ESP32 LEDC
        </button>
        {pwm?.servoAngleDeg !== null && pwm?.servoAngleDeg !== undefined && (
          <StatusBadge tone="good">Servo Mode</StatusBadge>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FieldInput label="Frequency" unit="Hz" type="number" min="0.1" step="any" value={freq} onChange={setFreq} />
        <FieldInput label="Duty Cycle" unit="%" type="number" min="0" max="100" step="any" value={duty} onChange={setDuty} />
      </div>

      <label className="block space-y-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--sb-muted)] px-1">
          Duty Slider ({pwm ? formatNumber(pwm.clampedDuty, 1) : 0}%)
        </span>
        <input
          type="range"
          min={Number(freq) >= 45 && Number(freq) <= 55 ? 2.5 : 0}
          max={Number(freq) >= 45 && Number(freq) <= 55 ? 12.5 : 100}
          step="0.5"
          value={pwm ? pwm.clampedDuty : 0}
          onChange={(e) => setDuty(e.target.value)}
          className="w-full accent-[var(--sb-primary)]"
        />
      </label>

      <SaveToJobPadButton
        toolId="pwm-calc"
        toolName="PWM Calculator"
        category="Electrical"
        summary={
          pwm
            ? `PWM ${freq}Hz @ ${formatNumber(pwm.clampedDuty, 1)}% (${formatNumber(pwm.onMs, 2)}ms ON${
                pwm.servoAngleDeg !== null ? ` · ~${Math.round(pwm.servoAngleDeg)}° servo` : ''
              })`
            : ''
        }
        disabled={!pwm}
      />
    </div>
  );
};
