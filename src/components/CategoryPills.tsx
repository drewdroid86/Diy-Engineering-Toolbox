import React from 'react';
import type { Category } from '../types';

interface CategoryPillsProps {
  categories: Category[];
  selected: Category;
  onSelect: (category: Category) => void;
}

export const CategoryPills: React.FC<CategoryPillsProps> = ({ categories, selected, onSelect }) => {
  return (
    <div className="flex overflow-x-auto gap-2 py-1 hide-scrollbar whitespace-nowrap">
      {categories.map((cat) => {
        const active = selected === cat;
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onSelect(cat)}
            className="px-3.5 py-1.5 rounded-full text-xs font-bold transition-all border shrink-0 cursor-pointer"
            style={
              active
                ? {
                    backgroundColor: 'var(--sb-primary)',
                    borderColor: 'var(--sb-primary)',
                    color: 'var(--sb-on-primary)',
                  }
                : {
                    backgroundColor: 'var(--sb-card)',
                    borderColor: 'var(--sb-border)',
                    color: 'var(--sb-muted)',
                  }
            }
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
};
