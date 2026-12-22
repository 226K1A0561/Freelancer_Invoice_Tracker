import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatCents, dollarsToCents, safeDollarsToCents } from '../../lib/money';
import type { Client } from '../../types/models';
import { createInvoice } from './api';

// Line items are stored as text while typing, and converted to cents on save.
interface DraftItem {
  key: number;
  description: string;
  quantity: string;
  price: string;
}

interface Props {
  clients: Client[];
}

let nextKey = 1;
const emptyItem = (): DraftItem => ({ key: nextKey++, description: '', quantity: '1', price: '' });

export default function InvoiceEditor({ clients }: Props) {
  const navigate = useNavigate();
  const [clientId, setClientId] = useState(clients[0]?.id ?? '');
  const [dueDate, setDueDate] = useState('');
  const [items, setItems] = useState<DraftItem[]>([emptyItem()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Live total shown while typing. Invalid rows count as zero until fixed.
  const totalCents = items.reduce((sum, item) => {
    const qty = Number(item.quantity) || 0;
    return sum + qty * safeDollarsToCents(item.price);
  }, 0);

  function updateItem(key: number, patch: Partial<DraftItem>) {
    setItems((prev) => prev.map((item) => (item.key === key ? { ...item, ...patch } : item)));
  }

  function removeItem(key: number) {
    setItems((prev) => (prev.length > 1 ? prev.filter((item) => item.key !== key) : prev));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!clientId) {
      setError('Add a client before creating an invoice.');
      return;
    }

    try {
      const lineItems = items.map((item) => {
        const quantity = Number(item.quantity);
        if (!item.description.trim()) throw new Error('Every line item needs a description.');
        if (!Number.isInteger(quantity) || quantity <= 0) {
          throw new Error('Quantity must be a whole number greater than zero.');
        }
        return {
          description: item.description.trim(),
          quantity,
          unit_price_cents: dollarsToCents(item.price),
        };
      });

      setSaving(true);
      const invoiceId = await createInvoice({
        clientId,
        dueDate: dueDate || null,
        items: lineItems,
      });
      navigate(`/invoices/${invoiceId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the invoice.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <div className="card stack">
        <div className="form-grid">
          <div className="field">
            <label htmlFor="client">Client</label>
            <select id="client" className="select" value={clientId}
              onChange={(e) => setClientId(e.target.value)}>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>{client.name}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="due">Due date</label>
            <input id="due" type="date" className="input" value={dueDate}
              onChange={(e) => setDueDate(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="card stack">
        <h2>Line items</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Description</th>
                <th style={{ width: 90 }}>Qty</th>
                <th style={{ width: 140 }}>Unit price</th>
                <th aria-label="Remove" />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.key}>
                  <td>
                    <input className="input" value={item.description}
                      onChange={(e) => updateItem(item.key, { description: e.target.value })} />
                  </td>
                  <td>
                    <input className="input" inputMode="numeric" value={item.quantity}
                      onChange={(e) => updateItem(item.key, { quantity: e.target.value })} />
                  </td>
                  <td>
                    <input className="input" inputMode="decimal" placeholder="0.00" value={item.price}
                      onChange={(e) => updateItem(item.key, { price: e.target.value })} />
                  </td>
                  <td>
                    <button type="button" className="btn btn-ghost btn-small btn-danger"
                      onClick={() => removeItem(item.key)} disabled={items.length === 1}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <button type="button" className="btn" onClick={() => setItems((p) => [...p, emptyItem()])}>
            Add line item
          </button>
        </div>

        <div className="totals">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="muted">Total</span>
            <span className="grand">{formatCents(totalCents)}</span>
          </div>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="row row-end">
        <button type="button" className="btn btn-ghost" onClick={() => navigate('/invoices')}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving || clients.length === 0}>
          {saving ? 'Creating...' : 'Create invoice'}
        </button>
      </div>
    </form>
  );
}