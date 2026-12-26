import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Search "shelf", "2x4", "resistor", "post hole"...',
}) => {
  return (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--sb-muted)]" />
      <input
        type="search"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search tools"
        className="w-full rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] py-2.5 pl-10 pr-9 text-sm font-medium text-[var(--sb-ink)] placeholder:text-[var(--sb-muted)] outline-none transition-all focus:border-[var(--sb-primary)] focus:ring-2 focus:ring-[var(--sb-primary)]/20"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[var(--sb-muted)] hover:bg-[var(--sb-surface)] hover:text-[var(--sb-ink)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
