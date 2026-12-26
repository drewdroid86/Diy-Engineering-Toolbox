import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2, Sparkles, AlertCircle, Trash2 } from 'lucide-react';
import { useChat } from '../hooks/useChat';
import { getGeminiApiKey } from '../lib/gemini';
import { motion, AnimatePresence } from 'framer-motion';

interface GeminiAssistantProps {
  toolContext?: {
    name: string;
    category: string;
    description: string;
  };
}

export const GeminiAssistant: React.FC<GeminiAssistantProps> = ({ toolContext }) => {
  const [input, setInput] = useState('');
  const systemPrompt = toolContext
    ? `You are SparkBench Shop AI helping a DIY maker inside the "${toolContext.name}" (${toolContext.category}) tool. ${toolContext.description}. Give concise, practical, safety-first guidance with concrete part or measurement suggestions.`
    : undefined;
  const { messages, loading, error, sendMessage, clearMessages } = useChat(systemPrompt);
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasKey = Boolean(getGeminiApiKey());

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (preset?: string) => {
    const text = (preset ?? input).trim();
    if (!text || loading) return;
    if (!preset) setInput('');
    await sendMessage(text);
  };

  const starterPrompts = toolContext
    ? [
        `Explain ${toolContext.name} simply with a DIY example`,
        `Common mistakes to avoid when using ${toolContext.name}`,
      ]
    : [
        'Best resistor for a 5V red LED?',
        'How thick should a 36" pine shelf be?',
      ];

  return (
    <div className="flex flex-col h-full rounded-3xl border border-[var(--sb-border)] bg-[var(--sb-card)] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--sb-border)] bg-[var(--sb-surface)]">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-[var(--sb-primary)] shrink-0" />
          <span className="text-xs font-bold text-[var(--sb-ink)] truncate">
            {toolContext ? `Shop AI · ${toolContext.name}` : 'SparkBench Shop AI'}
          </span>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={clearMessages}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--sb-muted)] hover:text-[var(--sb-ink)] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-3 scroll-smooth min-h-[260px] max-h-[440px]"
      >
        {!hasKey && (
          <div
            className="rounded-2xl p-3 text-xs font-medium flex items-start gap-2 border"
            style={{
              backgroundColor: 'var(--sb-warn-bg)',
              color: 'var(--sb-warn-fg)',
              borderColor: 'color-mix(in srgb, var(--sb-warn-fg) 25%, transparent)',
            }}
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Add a Gemini API key in <strong>Settings → Live Data &amp; APIs</strong> to enable live Shop AI answers.
            </span>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center text-center py-8 px-4 space-y-3"
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--sb-primary) 12%, transparent)',
                  color: 'var(--sb-primary)',
                }}
              >
                <Sparkles className="w-6 h-6" />
              </div>
              <p className="text-xs text-[var(--sb-muted)] max-w-[260px]">
                Ask about formulas, material substitutions, wiring safety, or Arduino parts.
              </p>
              <div className="flex flex-col gap-2 w-full max-w-xs pt-1">
                {starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="rounded-xl border border-[var(--sb-border)] bg-[var(--sb-surface)] px-3 py-2 text-xs font-semibold text-[var(--sb-ink)] hover:border-[var(--sb-primary)] transition-colors cursor-pointer text-left"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            messages.map((m, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className="max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed border"
                  style={
                    m.role === 'user'
                      ? {
                          backgroundColor: 'var(--sb-primary)',
                          color: 'var(--sb-on-primary)',
                          borderColor: 'var(--sb-primary)',
                        }
                      : {
                          backgroundColor: 'var(--sb-surface)',
                          color: 'var(--sb-ink)',
                          borderColor: 'var(--sb-border)',
                        }
                  }
                >
                  <div className="flex items-center gap-1.5 mb-1 opacity-75">
                    {m.role === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                    <span className="text-[10px] font-bold uppercase tracking-wider">
                      {m.role === 'user' ? 'You' : 'Shop AI'}
                    </span>
                  </div>
                  <p className="whitespace-pre-wrap">{m.content}</p>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>

        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-surface)] px-4 py-2.5 flex items-center gap-2 text-xs font-bold text-[var(--sb-primary)]">
              <Loader2 className="w-4 h-4 animate-spin" />
              Thinking...
            </div>
          </div>
        )}

        {error && (
          <div
            className="rounded-2xl p-3 flex items-start gap-2.5 border text-xs"
            style={{
              backgroundColor: 'var(--sb-bad-bg)',
              color: 'var(--sb-bad-fg)',
              borderColor: 'color-mix(in srgb, var(--sb-bad-fg) 25%, transparent)',
            }}
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-[var(--sb-border)] bg-[var(--sb-surface)]">
        <div className="flex items-center gap-2 rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-3 py-1.5 focus-within:border-[var(--sb-primary)]">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about this build or formula..."
            className="flex-1 bg-transparent py-1.5 text-sm text-[var(--sb-ink)] placeholder:text-[var(--sb-muted)] outline-none"
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="p-2 rounded-xl transition-all cursor-pointer disabled:opacity-40"
            style={{ backgroundColor: 'var(--sb-primary)', color: 'var(--sb-on-primary)' }}
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
