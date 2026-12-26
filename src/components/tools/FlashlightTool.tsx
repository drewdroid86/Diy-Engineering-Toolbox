import React, { useEffect, useState } from 'react';
import { Flashlight, Sun, AlertTriangle, X } from 'lucide-react';
import { SegmentedControl } from '../ui/ToolPrimitives';

type LightMode = 'cool' | 'warm' | 'sos';

export const FlashlightTool: React.FC = () => {
  const [on, setOn] = useState(false);
  const [mode, setMode] = useState<LightMode>('cool');
  const [strobeHigh, setStrobeHigh] = useState(true);

  useEffect(() => {
    if (!on || mode !== 'sos') return;
    const id = window.setInterval(() => {
      setStrobeHigh((prev) => !prev);
    }, 320);
    return () => window.clearInterval(id);
  }, [on, mode]);

  const bgColor =
    mode === 'cool'
      ? '#FFFFFF'
      : mode === 'warm'
      ? '#FFE7B3'
      : strobeHigh
      ? '#FFFFFF'
      : '#111111';

  const isLightSurface = mode !== 'sos' || strobeHigh;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-8 flex flex-col items-center justify-center gap-6 text-center">
        <button
          type="button"
          onClick={() => setOn(true)}
          aria-label="Turn on inspection light"
          className="w-32 h-32 rounded-full flex items-center justify-center transition-transform active:scale-95 shadow-lg cursor-pointer"
          style={{
            backgroundColor: 'var(--sb-primary)',
            color: 'var(--sb-on-primary)',
          }}
        >
          {mode === 'cool' ? (
            <Flashlight className="w-14 h-14" />
          ) : mode === 'warm' ? (
            <Sun className="w-14 h-14" />
          ) : (
            <AlertTriangle className="w-14 h-14" />
          )}
        </button>

        <div className="space-y-1">
          <p className="text-base font-black text-[var(--sb-ink)]">Tap to Launch Full-Screen Lamp</p>
          <p className="text-xs text-[var(--sb-muted)]">
            Fills the entire viewport with steady Cool White, Warm Shop, or SOS strobe light.
          </p>
        </div>

        <div className="w-full max-w-xs">
          <SegmentedControl
            value={mode}
            onChange={setMode}
            options={[
              { value: 'cool', label: 'Cool White' },
              { value: 'warm', label: 'Warm Shop' },
              { value: 'sos', label: 'SOS Strobe' },
            ]}
          />
        </div>
      </div>

      {on && (
        <div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-end p-8 transition-colors duration-150"
          style={{ backgroundColor: bgColor }}
          role="dialog"
          aria-label="Full-screen inspection light"
        >
          <button
            type="button"
            onClick={() => setOn(false)}
            className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-black shadow-2xl cursor-pointer border"
            style={
              isLightSurface
                ? { backgroundColor: '#1A1917', color: '#FFFFFF', borderColor: '#1A1917' }
                : { backgroundColor: '#FFFFFF', color: '#1A1917', borderColor: '#FFFFFF' }
            }
          >
            <X className="w-4 h-4" />
            <span>Turn Off Light</span>
          </button>
        </div>
      )}
    </div>
  );
};
