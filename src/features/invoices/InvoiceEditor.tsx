import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatBase, dollarsToCents, safeDollarsToCents, getRate, CURRENCIES } from '../../lib/money';
import { DEFAULT_CURRENCY } from '../../lib/config';
import type { Client } from '../../types/models';
import { createInvoice } from './api';

interface DraftItem {
  key: number;
  description: string;
  quantity: string;
  price: string;
}

let nextKey = 1;
const emptyItem = (): DraftItem => ({ key: nextKey++, description: '', quantity: '1', price: '' });

export default function InvoiceEditor({ clients }: { clients: Client[] }) {
  const navigate = useNavigate();
  const [clientId, setClientId] = useState(clients[0]?.id ?? '');
  const [dueDate, setDueDate] = useState('');
  const [items, setItems] = useState<DraftItem[]>([emptyItem()]);
  const [currency, setCurrency] = useState({ code: DEFAULT_CURRENCY, rate: 1 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const client = clients.find((c) => c.id === clientId);

  // Converts a typed price into base-currency cents.
  const toBaseCents = (cents: number) => Math.round(cents / currency.rate);

  // Total in USD (what gets saved).
  const totalCents = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * toBaseCents(safeDollarsToCents(item.price)),
    0
  );

  // Total in the currency you're typing prices in.
  const enteredCents = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * safeDollarsToCents(item.price),
    0
  );
  const enteredTotal = new Intl.NumberFormat(undefined, { style: 'currency', currency: currency.code })
    .format(enteredCents / 100);

  function updateItem(key: number, patch: Partial<DraftItem>) {
    setItems((prev) => prev.map((item) => (item.key === key ? { ...item, ...patch } : item)));
  }

  function changeCurrency(code: string) {
    getRate(code)
      .then((rate) => setCurrency({ code, rate }))
      .catch((err: Error) => setError(err.message));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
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
          unit_price_cents: toBaseCents(dollarsToCents(item.price)),
        };
      });

      setSaving(true);
      const id = await createInvoice({ clientId, dueDate: dueDate || null, items: lineItems });
      navigate(`/invoices/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the invoice.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <div className="card form-grid">
        <label className="field">Client
          <select className="select" value={clientId} onChange={(e) => setClientId(e.target.value)}>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="field">Due date
          <input type="date" className="input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </label>
        <label className="field">Price currency
          <select className="select" value={currency.code} onChange={(e) => changeCurrency(e.target.value)}>
            {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>

      {client && (
        <div className="card">
          <h2>Bill to</h2>
          {client.name}<br />{client.address}<br />{client.email} · {client.phone}
        </div>
      )}

      <div className="card stack">
        <h2>Line items</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Description</th>
                <th style={{ width: 90 }}>Qty</th>
                <th style={{ width: 160 }}>Unit price ({currency.code})</th>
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
                      disabled={items.length === 1}
                      onClick={() => setItems((prev) => prev.filter((i) => i.key !== item.key))}>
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
        <div className="row row-end">
          <span className="muted">Total ({currency.code})</span>
          <strong>{enteredTotal}</strong>
          {currency.code !== DEFAULT_CURRENCY && (
            <span className="muted">≈ {formatBase(totalCents)}</span>
          )}
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="row row-end">
        <button type="button" className="btn btn-ghost" onClick={() => navigate('/invoices')}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Creating...' : 'Create invoice'}
        </button>
      </div>
    </form>
  );
}