import React, { useMemo } from 'react';
import { FlaskConical } from 'lucide-react';
import { TOOLS } from '../data';
import type { Category, Tool } from '../types';
import { useApp } from '../context/AppContext';
import { SearchBar } from '../components/SearchBar';
import { CategoryPills } from '../components/CategoryPills';
import { ToolCard } from '../components/ToolCard';

const DIY_CATEGORIES: Category[] = ['All', 'Electrical', 'Woodworking', 'Civil', 'Mechanical', 'General', 'Financial'];
const ALL_CATEGORIES: Category[] = [
  'All',
  'Electrical',
  'Woodworking',
  'Civil',
  'Mechanical',
  'General',
  'Financial',
  'Dev',
  'AI/ML',
];

interface ToolsBrowseProps {
  search: string;
  onSearchChange: (val: string) => void;
  category: Category;
  onCategoryChange: (cat: Category) => void;
  onOpenTool: (tool: Tool) => void;
}

export const ToolsBrowse: React.FC<ToolsBrowseProps> = ({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  onOpenTool,
}) => {
  const { pinnedIds, togglePin, showDevLab, setShowDevLab } = useApp();

  const categories = showDevLab ? ALL_CATEGORIES : DIY_CATEGORIES;

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      if (!showDevLab && tool.isDevLab && !q) return false;
      const matchesCategory = category === 'All' || tool.category === category;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        (tool.keywords?.some((kw) => kw.toLowerCase().includes(q)) ?? false)
      );
    });
  }, [search, category, showDevLab]);

  return (
    <div className="space-y-4 pb-28 lg:pb-12 pt-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[var(--sb-ink)]">Tools Library</h1>
          <p className="text-xs font-medium text-[var(--sb-muted)]">
            Showing {filteredTools.length} tool{filteredTools.length === 1 ? '' : 's'}
            {!showDevLab && !search ? ' · DIY & Maker Focus' : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            const next = !showDevLab;
            setShowDevLab(next);
            if (!next && (category === 'Dev' || category === 'AI/ML')) {
              onCategoryChange('All');
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--sb-border)] px-3 py-1.5 text-xs font-bold cursor-pointer transition-colors"
          style={
            showDevLab
              ? { backgroundColor: 'var(--sb-good-bg)', color: 'var(--sb-good-fg)', borderColor: 'transparent' }
              : { backgroundColor: 'var(--sb-card)', color: 'var(--sb-muted)' }
          }
        >
          <FlaskConical className="w-3.5 h-3.5" />
          <span>{showDevLab ? 'Dev & AI Lab: On' : 'Dev & AI Lab: Off'}</span>
        </button>
      </header>

      <div className="sticky top-0 z-20 -mx-1 px-1 py-2 bg-[var(--sb-bg)]/95 backdrop-blur space-y-2.5">
        <SearchBar value={search} onChange={onSearchChange} />
        <CategoryPills categories={categories} selected={category} onSelect={onCategoryChange} />
      </div>

      {filteredTools.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--sb-border)] bg-[var(--sb-card)] p-10 text-center space-y-2">
          <p className="text-sm font-bold text-[var(--sb-ink)]">No tools matched &ldquo;{search}&rdquo;</p>
          <p className="text-xs text-[var(--sb-muted)]">
            Try terms like &ldquo;bookshelf&rdquo;, &ldquo;2x4&rdquo;, &ldquo;led&rdquo;, or toggle Dev &amp; AI Lab.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filteredTools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              isPinned={pinnedIds.includes(tool.id)}
              onTogglePin={() => togglePin(tool.id)}
              onClick={() => onOpenTool(tool)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
