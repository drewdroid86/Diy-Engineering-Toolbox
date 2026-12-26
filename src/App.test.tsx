import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from './App';

describe('SparkBench App Integration', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.dataset.theme = 'light';
    Object.defineProperty(window, 'scrollTo', { value: vi.fn(), writable: true });
  });

  it('boots onto SparkBench Workbench in Daylight Shop mode', () => {
    render(<App />);
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(screen.getByRole('heading', { name: 'SparkBench' })).toBeInTheDocument();
    expect(screen.getByText(/Quick Tape-Measure/i)).toBeInTheDocument();
    expect(screen.getByText(/What Are You Building\?/i)).toBeInTheDocument();
  });

  it('switches across all 4 real navigation tabs and toggles theme', async () => {
    render(<App />);

    fireEvent.click(screen.getAllByRole('button', { name: /Tools/i })[0]);
    expect(await screen.findByRole('heading', { name: 'Tools Library' })).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: /Job Pad/i })[0]);
    expect(await screen.findByRole('heading', { name: /Job Pad & History/i })).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: /Settings/i })[0]);
    expect(await screen.findByRole('heading', { name: 'Settings' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Dark' }));
    await waitFor(() => {
      expect(document.documentElement.dataset.theme).toBe('dark');
    });
  });

  it('searches by DIY keyword "bookshelf", pins Shelf Sag, and clears pins reactively', async () => {
    render(<App />);

    fireEvent.click(screen.getAllByRole('button', { name: /Tools/i })[0]);
    const searchInput = await screen.findByLabelText('Search tools');
    fireEvent.change(searchInput, { target: { value: 'bookshelf' } });

    expect(await screen.findByText('Shelf Sag')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Pin Shelf Sag' }));

    fireEvent.click(screen.getAllByRole('button', { name: /Workbench/i })[0]);
    expect(await screen.findByText('Pinned on Your Bench')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: /Settings/i })[0]);
    const clearBtns = await screen.findAllByRole('button', { name: 'Clear' });
    fireEvent.click(clearBtns[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Clear' }));

    fireEvent.click(screen.getAllByRole('button', { name: /Workbench/i })[0]);
    await waitFor(() => {
      expect(screen.queryByText('Pinned on Your Bench')).not.toBeInTheDocument();
    });
  });

  it('lazy-loads Concrete Volume tool and saves calculation to Job Pad', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Open Concrete Volume' }));
    expect(await screen.findByText(/Total 60 lb Bags Needed/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Save to Job Pad$/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));

    fireEvent.click(screen.getAllByRole('button', { name: /Job Pad/i })[0]);
    expect(await screen.findByText(/Concrete Slab/i)).toBeInTheDocument();
  });
});
