import React from 'react';
import type { Tool } from '../types';
import { Pin } from 'lucide-react';
import { getToolIcon, getCategoryTone } from '../lib/toolIcons';

interface ToolCardProps {
  tool: Tool;
  isPinned: boolean;
  onTogglePin: (e: React.MouseEvent) => void;
  onClick: () => void;
  variant?: 'card' | 'compact';
}

export const ToolCard: React.FC<ToolCardProps> = ({
  tool,
  isPinned,
  onTogglePin,
  onClick,
  variant = 'card',
}) => {
  const Icon = getToolIcon(tool.id, tool.category);
  const accent = getCategoryTone(tool.category);

  if (variant === 'compact') {
    return (
      <div className="shrink-0 w-[180px] rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-3 flex flex-col gap-2 hover:border-[var(--sb-primary)] transition-colors">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={onClick}
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
            style={{ backgroundColor: accent.bg, color: accent.fg }}
            aria-label={`Open ${tool.name}`}
          >
            <Icon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onTogglePin}
            aria-label={isPinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
            className="p-1.5 rounded-lg transition-colors cursor-pointer"
            style={
              isPinned
                ? { backgroundColor: 'var(--sb-primary)', color: 'var(--sb-on-primary)' }
                : { backgroundColor: 'var(--sb-surface)', color: 'var(--sb-muted)' }
            }
          >
            <Pin className="w-3.5 h-3.5" />
          </button>
        </div>
        <button type="button" onClick={onClick} className="text-left cursor-pointer min-w-0">
          <p className="text-xs font-bold text-[var(--sb-ink)] truncate">{tool.name}</p>
          <p className="text-[11px] text-[var(--sb-muted)] line-clamp-1 mt-0.5">{tool.description}</p>
        </button>
      </div>
    );
  }

  return (
    <div className="group relative rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-3.5 flex items-start gap-3 transition-all hover:border-[var(--sb-primary)] hover:shadow-sm">
      <button
        type="button"
        onClick={onClick}
        className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 cursor-pointer transition-transform group-hover:scale-105"
        style={{ backgroundColor: accent.bg, color: accent.fg }}
        aria-label={`Open ${tool.name}`}
      >
        <Icon className="w-5 h-5" />
      </button>

      <button type="button" onClick={onClick} className="flex-1 min-w-0 text-left cursor-pointer pr-7">
        <p className="text-sm font-bold text-[var(--sb-ink)] leading-snug truncate">{tool.name}</p>
        <p className="text-xs text-[var(--sb-muted)] line-clamp-1 mt-0.5">{tool.description}</p>
        <span
          className="inline-block mt-1.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
          style={{ backgroundColor: accent.bg, color: accent.fg }}
        >
          {tool.category}
        </span>
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onTogglePin(e);
        }}
        aria-label={isPinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
        className="absolute top-3 right-3 p-1.5 rounded-lg transition-colors cursor-pointer"
        style={
          isPinned
            ? { backgroundColor: 'var(--sb-primary)', color: 'var(--sb-on-primary)' }
            : { backgroundColor: 'var(--sb-surface)', color: 'var(--sb-muted)' }
        }
      >
        <Pin className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
