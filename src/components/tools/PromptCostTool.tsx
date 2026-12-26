import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Zap, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FieldInput, ResultBanner } from '../ui/ToolPrimitives';

interface ModelSpec {
  id: string;
  name: string;
  input: number;
  output: number;
}

interface OpenRouterModel {
  id: string;
  name: string;
  pricing?: {
    prompt?: string;
    completion?: string;
  };
}

const DEFAULT_MODELS: ModelSpec[] = [
  { id: 'gpt-4o', name: 'GPT-4o', input: 5.0, output: 15.0 },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', input: 0.15, output: 0.6 },
  { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', input: 3.0, output: 15.0 },
  { id: 'gemini-2-5-flash', name: 'Gemini 2.5 Flash', input: 0.3, output: 2.5 },
  { id: 'meta-llama/llama-3-70b-instruct', name: 'Llama 3 70B', input: 0.59, output: 0.79 },
];

const CURATED_IDS = [
  'openai/gpt-4o',
  'openai/gpt-4o-mini',
  'anthropic/claude-3.5-sonnet',
  'google/gemini-2.5-flash',
  'meta-llama/llama-3-70b-instruct',
];

export const PromptCostTool: React.FC = () => {
  const { apiKeys } = useApp();
  const openRouterKey = apiKeys.openrouter;

  const [inputTokens, setInputTokens] = useState('1000');
  const [outputTokens, setOutputTokens] = useState('500');
  const [modelId, setModelId] = useState(DEFAULT_MODELS[0].id);
  const [models, setModels] = useState<ModelSpec[]>(DEFAULT_MODELS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOpenRouterModels = useCallback(async () => {
    if (!openRouterKey) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('https://openrouter.ai/api/v1/models');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = (await response.json()) as { data?: OpenRouterModel[] };
      if (!Array.isArray(data.data)) throw new Error('Unexpected response');

      const curated: ModelSpec[] = data.data
        .filter((m) => CURATED_IDS.includes(m.id) && m.pricing?.prompt && m.pricing?.completion)
        .map((m) => ({
          id: m.id,
          name: m.name,
          input: Number(m.pricing!.prompt) * 1_000_000,
          output: Number(m.pricing!.completion) * 1_000_000,
        }));

      if (curated.length > 0) {
        setModels(curated);
        setModelId((prev) => (curated.some((m) => m.id === prev) ? prev : curated[0].id));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to refresh live prices');
    } finally {
      setLoading(false);
    }
  }, [openRouterKey]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchOpenRouterModels();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [fetchOpenRouterModels]);

  const active = models.find((m) => m.id === modelId) ?? models[0];
  const inTok = Math.max(0, Number(inputTokens) || 0);
  const outTok = Math.max(0, Number(outputTokens) || 0);
  const cost = (inTok / 1_000_000) * active.input + (outTok / 1_000_000) * active.output;

  return (
    <div className="space-y-5 w-full">
      <ResultBanner
        label="Estimated Request Cost"
        value={`$${cost.toFixed(cost < 0.01 ? 6 : 4)}`}
        subtitle={`$${active.input.toFixed(2)} in / $${active.output.toFixed(2)} out per 1M tokens`}
      >
        {openRouterKey && (
          <button
            type="button"
            onClick={fetchOpenRouterModels}
            disabled={loading}
            className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-3 py-1.5 text-xs font-bold text-[var(--sb-ink)] cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Live Pricing
          </button>
        )}
      </ResultBanner>

      {error && (
        <div
          className="rounded-xl p-2.5 flex items-center gap-2 text-xs font-medium"
          style={{ backgroundColor: 'var(--sb-warn-bg)', color: 'var(--sb-warn-fg)' }}
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Using built-in estimates ({error})</span>
        </div>
      )}

      <label className="block space-y-1.5">
        <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--sb-muted)] px-1">
          <Zap className="w-3.5 h-3.5 text-[var(--sb-primary)]" />
          Model Selection
        </span>
        <select
          value={modelId}
          onChange={(e) => setModelId(e.target.value)}
          className="w-full rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-4 py-3 text-sm font-bold text-[var(--sb-ink)] outline-none focus:border-[var(--sb-primary)]"
        >
          {models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </label>

      <div className="grid grid-cols-2 gap-3">
        <FieldInput label="Input Tokens" type="number" min="0" value={inputTokens} onChange={setInputTokens} />
        <FieldInput label="Output Tokens" type="number" min="0" value={outputTokens} onChange={setOutputTokens} />
      </div>
    </div>
  );
};
