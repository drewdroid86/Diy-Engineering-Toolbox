import React from 'react';
import { ClipboardPlus, AlertTriangle, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const StatusBadge: React.FC<{
  tone: 'good' | 'warn' | 'bad' | 'neutral';
  children: React.ReactNode;
}> = ({ tone, children }) => {
  const styles: Record<typeof tone, React.CSSProperties> = {
    good: { backgroundColor: 'var(--sb-good-bg)', color: 'var(--sb-good-fg)' },
    warn: { backgroundColor: 'var(--sb-warn-bg)', color: 'var(--sb-warn-fg)' },
    bad: { backgroundColor: 'var(--sb-bad-bg)', color: 'var(--sb-bad-fg)' },
    neutral: { backgroundColor: 'var(--sb-surface)', color: 'var(--sb-muted)' },
  };
  return (
    <span
      style={styles[tone]}
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider sb-mono"
    >
      {children}
    </span>
  );
};

export const ResultBanner: React.FC<{
  label: string;
  value: React.ReactNode;
  unit?: string;
  subtitle?: React.ReactNode;
  tone?: 'primary' | 'good' | 'warn' | 'bad';
  children?: React.ReactNode;
}> = ({ label, value, unit, subtitle, tone = 'primary', children }) => {
  const colorMap: Record<typeof tone, { bg: string; fg: string; border: string }> = {
    primary: {
      bg: 'color-mix(in srgb, var(--sb-primary) 10%, var(--sb-card))',
      fg: 'var(--sb-primary)',
      border: 'color-mix(in srgb, var(--sb-primary) 30%, var(--sb-border))',
    },
    good: { bg: 'var(--sb-good-bg)', fg: 'var(--sb-good-fg)', border: 'color-mix(in srgb, var(--sb-good-fg) 28%, transparent)' },
    warn: { bg: 'var(--sb-warn-bg)', fg: 'var(--sb-warn-fg)', border: 'color-mix(in srgb, var(--sb-warn-fg) 28%, transparent)' },
    bad: { bg: 'var(--sb-bad-bg)', fg: 'var(--sb-bad-fg)', border: 'color-mix(in srgb, var(--sb-bad-fg) 28%, transparent)' },
  };
  const palette = colorMap[tone];

  return (
    <div
      style={{ backgroundColor: palette.bg, borderColor: palette.border }}
      className="rounded-3xl border p-5 text-center space-y-1.5"
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--sb-muted)]">
        {label}
      </p>
      <div
        style={{ color: palette.fg }}
        className="text-3xl sm:text-4xl font-black sb-mono leading-tight"
      >
        {value}
        {unit && <span className="text-lg sm:text-xl font-bold ml-1.5 opacity-85">{unit}</span>}
      </div>
      {subtitle && (
        <p className="text-xs font-semibold text-[var(--sb-muted)]">{subtitle}</p>
      )}
      {children}
    </div>
  );
};

interface FieldInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  unit?: string;
  value: string;
  onChange: (value: string) => void;
}

export const FieldInput: React.FC<FieldInputProps> = ({
  label,
  unit,
  value,
  onChange,
  className = '',
  ...rest
}) => (
  <label className="block space-y-1.5">
    <span className="flex items-center justify-between px-1 text-[11px] font-bold uppercase tracking-wider text-[var(--sb-muted)]">
      <span>{label}</span>
      {unit && <span className="sb-mono opacity-80">{unit}</span>}
    </span>
    <input
      {...rest}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-4 py-3 text-base font-semibold text-[var(--sb-ink)] sb-mono outline-none transition-all focus:border-[var(--sb-primary)] focus:ring-2 focus:ring-[var(--sb-primary)]/20 ${className}`}
    />
  </label>
);

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div className="flex gap-1 rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-surface)] p-1">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className="flex-1 rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer"
            style={
              active
                ? {
                    backgroundColor: 'var(--sb-primary)',
                    color: 'var(--sb-on-primary)',
                  }
                : { color: 'var(--sb-muted)' }
            }
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export const SaveToJobPadButton: React.FC<{
  toolId: string;
  toolName: string;
  category: string;
  summary: string;
  detail?: string;
  disabled?: boolean;
}> = ({ toolId, toolName, category, summary, detail, disabled }) => {
  const { addJobItem } = useApp();
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => addJobItem({ toolId, toolName, category, summary, detail })}
      className="w-full inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-bold uppercase tracking-wider transition-all active:scale-[0.98] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
      style={{
        backgroundColor: 'var(--sb-secondary)',
        color: 'var(--sb-on-secondary)',
      }}
    >
      <ClipboardPlus className="w-4 h-4" />
      <span>Save to Job Pad</span>
    </button>
  );
};

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ToolErrorBoundary extends React.Component<
  { toolName: string; children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { toolName: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }

  componentDidUpdate(prevProps: { toolName: string }) {
    if (prevProps.toolName !== this.props.toolName && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-3xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-8 text-center space-y-4">
          <div
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{ backgroundColor: 'var(--sb-bad-bg)', color: 'var(--sb-bad-fg)' }}
          >
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[var(--sb-ink)]">
              Could not load {this.props.toolName}
            </h3>
            <p className="text-xs text-[var(--sb-muted)]">{this.state.message}</p>
          </div>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--sb-primary)', color: 'var(--sb-on-primary)' }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
