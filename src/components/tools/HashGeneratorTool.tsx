import React, { useEffect, useState } from 'react';
import { Copy, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const HashGeneratorTool: React.FC = () => {
  const { showToast } = useApp();
  const [input, setInput] = useState('');
  const [hashes, setHashes] = useState<{ input: string; results: Record<string, string> } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!input) return;

    const generate = async () => {
      if (typeof crypto === 'undefined' || !crypto.subtle) {
        if (active) setError('Web Crypto API requires HTTPS or localhost in this browser.');
        return;
      }
      try {
        const encoders = ['SHA-1', 'SHA-256', 'SHA-512'];
        const results: Record<string, string> = {};
        const msgUint8 = new TextEncoder().encode(input);
        for (const algo of encoders) {
          const hashBuffer = await crypto.subtle.digest(algo, msgUint8);
          const hashArray = Array.from(new Uint8Array(hashBuffer));
          results[algo] = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
        }
        if (active) {
          setError(null);
          setHashes({ input, results });
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Unable to compute hashes.');
      }
    };

    generate();
    return () => {
      active = false;
    };
  }, [input]);

  const displayedHashes = hashes && hashes.input === input ? hashes.results : {};
  const displayedError = input ? error : null;

  const copyHash = async (algo: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      showToast(`Copied ${algo}`);
    } catch {
      showToast('Clipboard unavailable');
    }
  };

  return (
    <div className="space-y-4 w-full">
      {displayedError && (
        <div
          className="rounded-2xl p-3 flex items-center gap-2 text-xs font-semibold border"
          style={{ backgroundColor: 'var(--sb-bad-bg)', color: 'var(--sb-bad-fg)', borderColor: 'transparent' }}
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{displayedError}</span>
        </div>
      )}

      {Object.keys(displayedHashes).length > 0 && (
        <div className="rounded-3xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-4 space-y-3">
          {Object.entries(displayedHashes).map(([algo, hash]) => (
            <div key={algo} className="space-y-1">
              <div className="flex justify-between items-center px-1">
                <span className="text-[11px] font-bold text-[var(--sb-primary)] uppercase tracking-widest sb-mono">
                  {algo}
                </span>
                <button
                  type="button"
                  onClick={() => copyHash(algo, hash)}
                  aria-label={`Copy ${algo} hash`}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--sb-muted)] hover:text-[var(--sb-ink)] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </button>
              </div>
              <div className="bg-[var(--sb-surface)] p-3 rounded-xl sb-mono text-xs text-[var(--sb-ink)] break-all border border-[var(--sb-border)]">
                {hash}
              </div>
            </div>
          ))}
        </div>
      )}

      <label className="block space-y-1.5">
        <span className="text-[11px] font-bold text-[var(--sb-muted)] uppercase tracking-wider px-1">
          Input Text
        </span>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={4}
          className="w-full rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-4 text-sm text-[var(--sb-ink)] placeholder:text-[var(--sb-muted)] outline-none focus:border-[var(--sb-primary)] resize-none"
          placeholder="Enter text to hash locally with Web Crypto..."
        />
      </label>
    </div>
  );
};
