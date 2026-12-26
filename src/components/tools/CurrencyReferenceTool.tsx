import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Globe, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatNumber } from '../../lib/formulas';
import { FieldInput } from '../ui/ToolPrimitives';

interface ExchangeRateRow {
  code: string;
  rate: number;
}

const DEFAULT_RATES: ExchangeRateRow[] = [
  { code: 'EUR', rate: 0.94 },
  { code: 'GBP', rate: 0.81 },
  { code: 'JPY', rate: 154.5 },
  { code: 'CAD', rate: 1.37 },
  { code: 'AUD', rate: 1.55 },
];

const FEATURED_CODES = ['EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'INR', 'BRL'];

export const CurrencyReferenceTool: React.FC = () => {
  const { apiKeys, precision } = useApp();
  const exchangeRateKey = apiKeys.exchangerate;

  const [amountUsd, setAmountUsd] = useState('100');
  const [rates, setRates] = useState<ExchangeRateRow[]>(DEFAULT_RATES);
  const [sourceLabel, setSourceLabel] = useState('Offline fallback rates');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const url = exchangeRateKey
        ? `https://v6.exchangerate-api.com/v6/${encodeURIComponent(exchangeRateKey)}/latest/USD`
        : 'https://api.frankfurter.app/latest?from=USD';

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} while fetching rates`);
      }
      const data = (await response.json()) as {
        result?: string;
        'error-type'?: string;
        conversion_rates?: Record<string, number>;
        rates?: Record<string, number>;
      };

      if (exchangeRateKey) {
        if (data.result !== 'success' || !data.conversion_rates) {
          throw new Error(data['error-type'] || 'Failed to parse ExchangeRate-API response');
        }
        const rows = Object.entries(data.conversion_rates)
          .filter(([code]) => FEATURED_CODES.includes(code))
          .map(([code, rate]) => ({ code, rate: Number(rate) }));
        setRates(rows);
        setSourceLabel('Live: ExchangeRate-API');
      } else {
        if (!data.rates) throw new Error('Unexpected Frankfurter response');
        const rows = Object.entries(data.rates)
          .filter(([code]) => FEATURED_CODES.slice(0, 5).includes(code))
          .map(([code, rate]) => ({ code, rate: Number(rate) }));
        setRates(rows);
        setSourceLabel('Live: Frankfurter');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach rate provider');
      setRates(DEFAULT_RATES);
      setSourceLabel('Offline fallback rates');
    } finally {
      setLoading(false);
    }
  }, [exchangeRateKey]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchRates();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [fetchRates]);

  const amt = Math.max(0, Number(amountUsd) || 0);

  return (
    <div className="space-y-4 w-full">
      <FieldInput label="Amount in USD" unit="USD" type="number" min="0" step="any" value={amountUsd} onChange={setAmountUsd} />

      <div className="rounded-3xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--sb-primary)]">
            <Globe className="w-4 h-4" />
            <span>{sourceLabel}</span>
          </div>
          <button
            type="button"
            onClick={fetchRates}
            disabled={loading}
            aria-label="Refresh exchange rates"
            className="p-2 rounded-xl bg-[var(--sb-surface)] text-[var(--sb-muted)] hover:text-[var(--sb-ink)] cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {error && (
          <div
            className="rounded-xl p-2.5 flex items-center gap-2 text-xs font-medium"
            style={{ backgroundColor: 'var(--sb-warn-bg)', color: 'var(--sb-warn-fg)' }}
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Using fallback rates ({error})</span>
          </div>
        )}

        <div className="space-y-2">
          {rates.map((r) => (
            <div
              key={r.code}
              className="flex items-center justify-between rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-surface)] px-4 py-3"
            >
              <div>
                <p className="text-sm font-black text-[var(--sb-ink)] sb-mono">{r.code}</p>
                <p className="text-[11px] text-[var(--sb-muted)] sb-mono">1 USD = {formatNumber(r.rate, 4)}</p>
              </div>
              <p className="text-base font-black text-[var(--sb-primary)] sb-mono">
                {(amt * r.rate).toLocaleString(undefined, { maximumFractionDigits: precision })}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
