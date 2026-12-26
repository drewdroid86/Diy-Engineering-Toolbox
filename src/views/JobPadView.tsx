import React, { useState } from 'react';
import { ClipboardList, Copy, Plus, Trash2, CheckCircle2, Circle, Clock } from 'lucide-react';
import { TOOLS } from '../data';
import type { Tool } from '../types';
import { useApp } from '../context/AppContext';

interface JobPadViewProps {
  onOpenTool: (tool: Tool) => void;
}

export const JobPadView: React.FC<JobPadViewProps> = ({ onOpenTool }) => {
  const {
    jobPadItems,
    addJobItem,
    toggleJobItem,
    removeJobItem,
    clearCompletedJobItems,
    recentIds,
    showToast,
  } = useApp();

  const [note, setNote] = useState('');

  const recentTools = recentIds
    .map((id) => TOOLS.find((t) => t.id === id))
    .filter((t): t is Tool => Boolean(t));

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) return;
    addJobItem({
      toolId: 'custom-note',
      toolName: 'Shop Note',
      category: 'General',
      summary: trimmed,
    });
    setNote('');
  };

  const handleCopyMarkdown = async () => {
    if (jobPadItems.length === 0) return;
    const md =
      '# SparkBench Job Pad\n\n' +
      jobPadItems
        .map(
          (item) =>
            `- [${item.done ? 'x' : ' '}] **${item.summary}** *(${item.toolName})*${
              item.detail ? ` — ${item.detail}` : ''
            }`
        )
        .join('\n');
    try {
      await navigator.clipboard.writeText(md);
      showToast('Copied Job Pad Markdown');
    } catch {
      showToast('Clipboard unavailable');
    }
  };

  const completedCount = jobPadItems.filter((i) => i.done).length;

  return (
    <div className="space-y-6 pb-28 lg:pb-12 pt-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[var(--sb-ink)]">Job Pad &amp; History</h1>
          <p className="text-xs font-medium text-[var(--sb-muted)]">
            {jobPadItems.length} item{jobPadItems.length === 1 ? '' : 's'} saved locally on this device
          </p>
        </div>

        {jobPadItems.length > 0 && (
          <div className="flex items-center gap-2">
            {completedCount > 0 && (
              <button
                type="button"
                onClick={clearCompletedJobItems}
                className="rounded-xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-3 py-2 text-xs font-bold text-[var(--sb-muted)] hover:text-[var(--sb-ink)] cursor-pointer"
              >
                Clear Done ({completedCount})
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer"
              style={{ backgroundColor: 'var(--sb-primary)', color: 'var(--sb-on-primary)' }}
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy MD</span>
            </button>
          </div>
        )}
      </header>

      {/* Quick Shop Note Input */}
      <form onSubmit={handleAddNote} className="flex gap-2">
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add a cut dimension, part number, or shopping note..."
          className="flex-1 rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-4 py-3 text-sm text-[var(--sb-ink)] placeholder:text-[var(--sb-muted)] outline-none focus:border-[var(--sb-primary)]"
        />
        <button
          type="submit"
          disabled={!note.trim()}
          className="inline-flex items-center gap-1.5 rounded-2xl px-4 py-3 text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-40"
          style={{ backgroundColor: 'var(--sb-secondary)', color: 'var(--sb-on-secondary)' }}
        >
          <Plus className="w-4 h-4" />
          <span>Add</span>
        </button>
      </form>

      {/* Checklist */}
      {jobPadItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--sb-border)] bg-[var(--sb-card)] p-10 text-center space-y-2">
          <ClipboardList className="w-9 h-9 mx-auto text-[var(--sb-muted)] opacity-60" />
          <p className="text-sm font-bold text-[var(--sb-ink)]">Your Job Pad is empty</p>
          <p className="text-xs text-[var(--sb-muted)] max-w-sm mx-auto">
            Add a quick note above, or hit <strong>Save to Job Pad</strong> inside Concrete, Shelf Sag, Slope, Board Foot, Resistor, or Ohm&apos;s Law.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {jobPadItems.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-4 py-3 flex items-start justify-between gap-3 transition-opacity"
              style={{ opacity: item.done ? 0.65 : 1 }}
            >
              <button
                type="button"
                onClick={() => toggleJobItem(item.id)}
                className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer"
              >
                {item.done ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[var(--sb-secondary)]" />
                ) : (
                  <Circle className="w-5 h-5 shrink-0 mt-0.5 text-[var(--sb-muted)]" />
                )}
                <div className="min-w-0">
                  <p
                    className={`text-sm font-bold text-[var(--sb-ink)] ${
                      item.done ? 'line-through' : ''
                    }`}
                  >
                    {item.summary}
                  </p>
                  <p className="text-xs text-[var(--sb-muted)] mt-0.5">
                    <span className="font-semibold text-[var(--sb-primary)]">{item.toolName}</span>
                    {item.detail ? ` · ${item.detail}` : ''}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => removeJobItem(item.id)}
                aria-label={`Remove ${item.summary}`}
                className="p-1.5 rounded-lg text-[var(--sb-muted)] hover:text-red-600 hover:bg-red-500/10 cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Recent Tool History */}
      <section className="space-y-3 pt-2">
        <h2 className="text-xs font-black uppercase tracking-[0.18em] text-[var(--sb-muted)] flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          <span>Recent Tool History</span>
        </h2>
        {recentTools.length === 0 ? (
          <p className="text-xs text-[var(--sb-muted)]">Open any tool to build your recent shortcut history.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {recentTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => onOpenTool(tool)}
                className="rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-4 py-3 text-left flex items-center justify-between gap-2 hover:border-[var(--sb-primary)] transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[var(--sb-ink)] truncate">{tool.name}</p>
                  <p className="text-[11px] text-[var(--sb-muted)]">{tool.category}</p>
                </div>
                <span className="text-xs font-bold text-[var(--sb-primary)] shrink-0">Open →</span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
