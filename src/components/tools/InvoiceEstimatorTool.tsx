import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePersistence } from '../../hooks/usePersistence';
import { useApp } from '../../context/AppContext';
import {
  Plus,
  Trash2,
  FileText,
  Download,
  Save,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface InvoiceItem {
  id: string;
  description: string;
  qty: number;
  rate: number;
}

interface Client {
  id: string;
  name: string;
  email: string;
  address: string;
}

interface Invoice {
  id: string;
  number: string;
  date: string;
  clientId: string;
  items: InvoiceItem[];
  taxRate: number;
  status: 'draft' | 'sent' | 'paid';
}

export const InvoiceEstimatorTool: React.FC = () => {
  const { showToast } = useApp();
  const [invoices, setInvoices] = usePersistence<Invoice[]>('saved_invoices', []);
  const [clients, setClients] = usePersistence<Client[]>('saved_clients', []);
  const [view, setView] = useState<'list' | 'create' | 'view'>('list');
  const [activeInvoiceId, setActiveInvoiceId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [addingClient, setAddingClient] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const clientMap = useMemo(
    () =>
      clients.reduce(
        (acc, client) => {
          acc[client.id] = client;
          return acc;
        },
        {} as Record<string, Client>
      ),
    [clients]
  );

  const activeInvoice = useMemo(
    () => invoices.find((inv) => inv.id === activeInvoiceId) ?? null,
    [invoices, activeInvoiceId]
  );

  const [newInvoice, setNewInvoice] = useState<Partial<Invoice>>(() => ({
    number: `INV-${Date.now().toString().slice(-6)}`,
    date: new Date().toISOString().split('T')[0],
    items: [{ id: '1', description: 'Shop Fabrication & Labor', qty: 1, rate: 75 }],
    taxRate: 8,
    status: 'draft',
  }));

  const calculateSubtotal = (items: InvoiceItem[]) =>
    items.reduce((acc, item) => acc + (Number(item.qty) || 0) * (Number(item.rate) || 0), 0);

  const calculateTotal = (invoice: Partial<Invoice>) => {
    const sub = calculateSubtotal(invoice.items || []);
    return sub * (1 + (Number(invoice.taxRate) || 0) / 100);
  };

  const handleAddClient = () => {
    const trimmed = newClientName.trim();
    if (!trimmed) return;
    const id = `cli-${Date.now()}`;
    setClients((prev) => [...prev, { id, name: trimmed, email: '', address: '' }]);
    setNewInvoice((prev) => ({ ...prev, clientId: id }));
    setNewClientName('');
    setAddingClient(false);
    setFormError(null);
  };

  const handleSaveInvoice = () => {
    if (!newInvoice.clientId) {
      setFormError('Please select or add a client before saving.');
      return;
    }
    setFormError(null);
    const finalInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      number: newInvoice.number || `INV-${Date.now().toString().slice(-6)}`,
      date: newInvoice.date || new Date().toISOString().split('T')[0],
      clientId: newInvoice.clientId,
      items: newInvoice.items || [],
      taxRate: Number(newInvoice.taxRate) || 0,
      status: 'draft',
    };
    setInvoices((prev) => [finalInvoice, ...prev]);
    setView('list');
    showToast(`Saved ${finalInvoice.number}`);
  };

  const handleDeleteInvoice = (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    setInvoices((prev) => prev.filter((inv) => inv.id !== id));
    setConfirmDeleteId(null);
    showToast('Invoice deleted');
  };

  const togglePaidStatus = (id: string) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === id ? { ...inv, status: inv.status === 'paid' ? 'draft' : 'paid' } : inv
      )
    );
  };

  return (
    <div className="flex flex-col gap-5 w-full min-h-[420px]">
      <AnimatePresence mode="wait">
        {view === 'list' && (
          <motion.div
            key="list"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold text-[var(--sb-muted)] uppercase tracking-wider">
                Saved Invoices ({invoices.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  setFormError(null);
                  setView('create');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--sb-primary)', color: 'var(--sb-on-primary)' }}
              >
                <Plus className="w-4 h-4" /> New Invoice
              </button>
            </div>

            {invoices.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[var(--sb-border)] bg-[var(--sb-card)] p-10 flex flex-col items-center text-center gap-3">
                <FileText className="w-9 h-9 text-[var(--sb-muted)] opacity-60" />
                <p className="text-xs text-[var(--sb-muted)] font-medium">
                  No saved invoices yet. Create your first estimate to get started.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {invoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-3.5 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveInvoiceId(inv.id);
                        setView('view');
                      }}
                      className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'var(--sb-surface)', color: 'var(--sb-primary)' }}
                      >
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[var(--sb-ink)] sb-mono truncate">{inv.number}</p>
                        <p className="text-xs text-[var(--sb-muted)] truncate">
                          {clientMap[inv.clientId]?.name || 'Unknown Client'} ·{' '}
                          <span className="uppercase font-bold">{inv.status}</span>
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm font-black sb-mono text-[var(--sb-primary)]">
                        ${calculateTotal(inv).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteInvoice(inv.id)}
                        className="rounded-lg px-2 py-1.5 text-xs font-bold cursor-pointer"
                        style={
                          confirmDeleteId === inv.id
                            ? { backgroundColor: 'var(--sb-bad-fg)', color: '#FFFFFF' }
                            : { backgroundColor: 'var(--sb-surface)', color: 'var(--sb-muted)' }
                        }
                        aria-label="Delete invoice"
                      >
                        {confirmDeleteId === inv.id ? 'Confirm' : <Trash2 className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {view === 'create' && (
          <motion.div
            key="create"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setView('list')}
                className="p-2 rounded-xl bg-[var(--sb-surface)] text-[var(--sb-ink)] cursor-pointer"
                aria-label="Back to invoices"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h3 className="text-sm font-bold text-[var(--sb-ink)]">New Invoice</h3>
            </div>

            {formError && (
              <div
                className="rounded-xl p-3 flex items-center gap-2 text-xs font-semibold"
                style={{ backgroundColor: 'var(--sb-bad-bg)', color: 'var(--sb-bad-fg)' }}
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[11px] font-bold text-[var(--sb-muted)] uppercase tracking-wider px-1 block">
                Client
              </label>
              <div className="flex gap-2">
                <select
                  value={newInvoice.clientId || ''}
                  onChange={(e) => {
                    setNewInvoice({ ...newInvoice, clientId: e.target.value });
                    setFormError(null);
                  }}
                  className="flex-1 rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-4 py-3 text-sm text-[var(--sb-ink)] outline-none"
                >
                  <option value="">Select a client...</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setAddingClient((v) => !v)}
                  className="rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-surface)] px-3.5 text-[var(--sb-primary)] font-bold cursor-pointer"
                  aria-label="Add new client"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              {addingClient && (
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="New client name..."
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddClient()}
                    className="flex-1 rounded-xl border border-[var(--sb-border)] bg-[var(--sb-card)] px-3 py-2 text-sm text-[var(--sb-ink)] outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddClient}
                    className="rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
                    style={{ backgroundColor: 'var(--sb-secondary)', color: 'var(--sb-on-secondary)' }}
                  >
                    Add
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-[var(--sb-muted)] uppercase tracking-wider px-1">
                  Line Items
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setNewInvoice({
                      ...newInvoice,
                      items: [
                        ...(newInvoice.items || []),
                        { id: String(Date.now()), description: '', qty: 1, rate: 0 },
                      ],
                    })
                  }
                  className="text-xs font-bold text-[var(--sb-primary)] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Item
                </button>
              </div>
              {newInvoice.items?.map((item, idx) => (
                <div key={item.id} className="rounded-2xl border border-[var(--sb-border)] bg-[var(--sb-card)] p-3.5 space-y-2.5">
                  <input
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) => {
                      const items = [...(newInvoice.items || [])];
                      items[idx] = { ...items[idx], description: e.target.value };
                      setNewInvoice({ ...newInvoice, items });
                    }}
                    className="w-full border-b border-[var(--sb-border)] bg-transparent py-1.5 text-sm text-[var(--sb-ink)] outline-none"
                  />
                  <div className="grid grid-cols-3 gap-3 items-end">
                    <label className="text-[10px] font-bold text-[var(--sb-muted)] uppercase">
                      Qty
                      <input
                        type="number"
                        value={item.qty}
                        onChange={(e) => {
                          const items = [...(newInvoice.items || [])];
                          items[idx] = { ...items[idx], qty: Number(e.target.value) };
                          setNewInvoice({ ...newInvoice, items });
                        }}
                        className="w-full bg-transparent text-sm font-bold text-[var(--sb-ink)] sb-mono outline-none mt-0.5"
                      />
                    </label>
                    <label className="text-[10px] font-bold text-[var(--sb-muted)] uppercase">
                      Rate ($)
                      <input
                        type="number"
                        value={item.rate}
                        onChange={(e) => {
                          const items = [...(newInvoice.items || [])];
                          items[idx] = { ...items[idx], rate: Number(e.target.value) };
                          setNewInvoice({ ...newInvoice, items });
                        }}
                        className="w-full bg-transparent text-sm font-bold text-[var(--sb-ink)] sb-mono outline-none mt-0.5"
                      />
                    </label>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          setNewInvoice({
                            ...newInvoice,
                            items: (newInvoice.items || []).filter((_, i) => i !== idx),
                          })
                        }
                        className="p-1.5 text-[var(--sb-muted)] hover:text-red-500 cursor-pointer"
                        aria-label="Remove line item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-3xl border border-[var(--sb-border)] bg-[var(--sb-surface)] p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold uppercase text-[var(--sb-muted)]">Total Estimate</span>
                <span className="text-2xl font-black sb-mono text-[var(--sb-primary)]">
                  ${calculateTotal(newInvoice).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSaveInvoice}
                className="w-full py-3 rounded-2xl text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
                style={{ backgroundColor: 'var(--sb-primary)', color: 'var(--sb-on-primary)' }}
              >
                <Save className="w-4 h-4" /> Save Invoice
              </button>
            </div>
          </motion.div>
        )}

        {view === 'view' && activeInvoice && (
          <motion.div
            key="view"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setView('list')}
                className="p-2 rounded-xl bg-[var(--sb-surface)] text-[var(--sb-ink)] cursor-pointer"
                aria-label="Back to list"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--sb-border)] bg-[var(--sb-card)] text-xs font-bold text-[var(--sb-ink)] cursor-pointer"
                >
                  <Download className="w-4 h-4" /> Print PDF
                </button>
                <button
                  type="button"
                  onClick={() => togglePaidStatus(activeInvoice.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: activeInvoice.status === 'paid' ? 'var(--sb-secondary)' : 'var(--sb-primary)',
                    color: '#FFFFFF',
                  }}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {activeInvoice.status === 'paid' ? 'Paid' : 'Mark Paid'}
                </button>
              </div>
            </div>

            <div className="bg-white text-[#1A1917] rounded-3xl p-6 sm:p-8 space-y-6 border border-[#DDD6C7] shadow-sm print:shadow-none">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h2 className="text-2xl font-black uppercase tracking-tight">Invoice</h2>
                  <p className="text-sm font-bold sb-mono text-[#635E56]">{activeInvoice.number}</p>
                  <p className="text-xs text-[#635E56] mt-0.5">{activeInvoice.date}</p>
                </div>
                <div className="rounded-xl px-3 py-1.5 text-xs font-black uppercase bg-[#D95D24] text-white">
                  SparkBench
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="font-bold uppercase text-[#635E56] mb-1">Bill To</p>
                  <p className="font-bold text-sm">{clientMap[activeInvoice.clientId]?.name || 'Unknown Client'}</p>
                </div>
                <div>
                  <p className="font-bold uppercase text-[#635E56] mb-1">Status</p>
                  <p className="font-bold text-sm uppercase">{activeInvoice.status}</p>
                </div>
              </div>

              <div className="divide-y divide-[#EFECE3] border-y border-[#EFECE3]">
                {activeInvoice.items.map((item) => (
                  <div key={item.id} className="py-2.5 flex justify-between text-xs">
                    <span className="font-semibold">{item.description || 'Line item'}</span>
                    <span className="sb-mono font-bold">
                      {item.qty} × ${item.rate}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col items-end gap-1 text-xs sb-mono">
                <div className="flex justify-between w-48 text-[#635E56]">
                  <span>Subtotal</span>
                  <span>${calculateSubtotal(activeInvoice.items).toFixed(2)}</span>
                </div>
                <div className="flex justify-between w-48 text-[#635E56]">
                  <span>Tax ({activeInvoice.taxRate}%)</span>
                  <span>${(calculateSubtotal(activeInvoice.items) * (activeInvoice.taxRate / 100)).toFixed(2)}</span>
                </div>
                <div className="flex justify-between w-48 pt-2 border-t border-[#DDD6C7] text-base font-black text-[#D95D24]">
                  <span>Total</span>
                  <span>${calculateTotal(activeInvoice).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
