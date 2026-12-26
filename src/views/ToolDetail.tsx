import React, { Suspense, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Share2, Pin, Sparkles, X, Loader2 } from 'lucide-react';
import type { Tool } from '../types';
import { renderToolElement } from '../lib/toolRegistry';
import { useApp } from '../context/AppContext';
import { ToolErrorBoundary } from '../components/ui/ToolPrimitives';

const LazyGeminiAssistant = React.lazy(() =>
  import('../components/GeminiAssistant').then((m) => ({ default: m.GeminiAssistant }))
);

interface ToolDetailProps {
  tool: Tool;
  onClose: () => void;
}

export const ToolDetail: React.FC<ToolDetailProps> = ({ tool, onClose }) => {
  const { pinnedIds, togglePin, unitSystem, precision, showToast } = useApp();
  const [aiOpen, setAiOpen] = useState(false);

  const isPinned = pinnedIds.includes(tool.id);
  const toolNode = renderToolElement(tool.id);

  const handleShare = async () => {
    const shareText = `${tool.name} (${tool.category}) — ${tool.description}\nSparkBench DIY & Engineering Workbench`;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({ title: `${tool.name} · SparkBench`, text: shareText });
        return;
      }
      await navigator.clipboard.writeText(shareText);
      showToast(`Copied ${tool.name} summary`);
    } catch (err) {
      // User canceling native share shouldn't show a scary error
      if (err instanceof Error && err.name === 'AbortError') return;
      showToast(`Ready to share: ${tool.name}`);
    }
  };

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 30, stiffness: 260 }}
      className="fixed inset-0 z-50 flex flex-col bg-[var(--sb-bg)] text-[var(--sb-ink)]"
    >
      <div className="h-[3px] w-full shrink-0" style={{ backgroundColor: 'var(--sb-primary)' }} />

      <header className="flex items-center justify-between gap-2 px-4 py-3.5 border-b border-[var(--sb-border)] bg-[var(--sb-card)]/95 backdrop-blur shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="p-2 -ml-1 rounded-xl bg-[var(--sb-surface)] text-[var(--sb-ink)] hover:opacity-85 active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-base font-black leading-tight text-[var(--sb-ink)] truncate">
              {tool.name}
            </h1>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--sb-primary)] sb-mono">
              {tool.category} · {unitSystem} · {precision}dp
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {tool.id !== 'gemini-assistant' && (
            <button
              type="button"
              onClick={() => setAiOpen(true)}
              aria-label="Ask Shop AI"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-[var(--sb-border)] bg-[var(--sb-surface)] text-xs font-bold text-[var(--sb-ink)] hover:border-[var(--sb-primary)] cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[var(--sb-primary)]" />
              <span className="hidden sm:inline">Ask AI</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              togglePin(tool.id);
              showToast(isPinned ? `Unpinned ${tool.name}` : `Pinned ${tool.name}`);
            }}
            aria-label={isPinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
            className="p-2 rounded-xl transition-colors cursor-pointer"
            style={
              isPinned
                ? { backgroundColor: 'var(--sb-primary)', color: 'var(--sb-on-primary)' }
                : { backgroundColor: 'var(--sb-surface)', color: 'var(--sb-muted)' }
            }
          >
            <Pin className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label={`Share ${tool.name}`}
            className="p-2 rounded-xl bg-[var(--sb-surface)] text-[var(--sb-muted)] hover:text-[var(--sb-ink)] cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="mx-auto max-w-2xl space-y-6 tool-stage">
          <ToolErrorBoundary toolName={tool.name}>
            <Suspense
              fallback={
                <div className="rounded-3xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-12 flex flex-col items-center justify-center gap-3">
                  <Loader2 className="w-6 h-6 animate-spin text-[var(--sb-primary)]" />
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--sb-muted)]">
                    Loading {tool.name}...
                  </p>
                </div>
              }
            >
              {toolNode ?? (
                <div className="rounded-3xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-8 text-center">
                  <p className="text-sm font-bold text-[var(--sb-ink)]">Tool not found in registry.</p>
                </div>
              )}
            </Suspense>
          </ToolErrorBoundary>

          <section className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-[var(--sb-border)]" />
              <h3 className="text-[11px] font-bold text-[var(--sb-muted)] uppercase tracking-[0.2em]">
                How It Works
              </h3>
              <div className="h-px flex-1 bg-[var(--sb-border)]" />
            </div>
            <div className="rounded-3xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-5">
              <p className="text-sm text-[var(--sb-muted)] leading-relaxed">{tool.longDescription}</p>
            </div>
          </section>
        </div>
      </main>

      {/* Contextual Shop AI Drawer */}
      <AnimatePresence>
        {aiOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
            onClick={() => setAiOpen(false)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-lg max-h-[82vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[var(--sb-bg)] border border-[var(--sb-border)] overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--sb-border)] bg-[var(--sb-card)]">
                <span className="text-sm font-black text-[var(--sb-ink)]">Ask Shop AI</span>
                <button
                  type="button"
                  onClick={() => setAiOpen(false)}
                  aria-label="Close AI drawer"
                  className="p-1.5 rounded-lg bg-[var(--sb-surface)] text-[var(--sb-muted)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3 overflow-y-auto flex-1">
                <Suspense
                  fallback={
                    <div className="p-8 flex flex-col items-center justify-center gap-2 text-xs text-[var(--sb-muted)]">
                      <Loader2 className="w-5 h-5 animate-spin text-[var(--sb-primary)]" />
                      <span>Loading Shop AI...</span>
                    </div>
                  }
                >
                  <LazyGeminiAssistant
                    toolContext={{
                      name: tool.name,
                      category: tool.category,
                      description: tool.description,
                    }}
                  />
                </Suspense>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
