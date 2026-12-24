import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { dollarsToCents, safeDollarsToCents } from '../../lib/money';
import { formatMoney, INVOICE_CURRENCIES } from '../../lib/format';
import type { Client } from '../../types/models';
import { createInvoice } from './api';

let nextKey = 1;
const emptyItem = () => ({ key: nextKey++, description: '', quantity: '1', price: '' });

export default function InvoiceEditor({ clients }: { clients: Client[] }) {
  const navigate = useNavigate();
  const [clientId, setClientId] = useState(clients[0]?.id ?? '');
  const [dueDate, setDueDate] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [items, setItems] = useState([emptyItem()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const client = clients.find((c) => c.id === clientId);

  const total = items.reduce((s, i) => s + (Number(i.quantity) || 0) * safeDollarsToCents(i.price), 0);

  const update = (key: number, field: 'description' | 'quantity' | 'price', value: string) =>
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, [field]: value } : i)));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const lines = items.map((i) => {
        const quantity = Number(i.quantity);
        if (!i.description.trim()) throw new Error('Every line item needs a description.');
        if (!Number.isInteger(quantity) || quantity <= 0) throw new Error('Quantity must be a whole number above zero.');
        return { description: i.description.trim(), quantity, unit_price_cents: dollarsToCents(i.price) };
      });
      setSaving(true);
      const id = await createInvoice({ clientId, dueDate: dueDate || null, currency, items: lines });
      navigate(`/invoices/${id}`);
    } catch (err) {
      setError((err as Error).message);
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
        <label className="field">Currency
          <select className="select" value={currency} onChange={(e) => setCurrency(e.target.value)}>
            {INVOICE_CURRENCIES.map((c) => <option key={c}>{c}</option>)}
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
            <thead><tr><th>Description</th><th>Qty</th><th>Unit price ({currency})</th><th /></tr></thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.key}>
                  <td><input className="input" value={i.description} onChange={(e) => update(i.key, 'description', e.target.value)} /></td>
                  <td><input className="input" value={i.quantity} onChange={(e) => update(i.key, 'quantity', e.target.value)} /></td>
                  <td><input className="input" placeholder="0.00" value={i.price} onChange={(e) => update(i.key, 'price', e.target.value)} /></td>
                  <td>
                    <button type="button" className="btn btn-ghost btn-danger" disabled={items.length === 1}
                      onClick={() => setItems((p) => p.filter((x) => x.key !== i.key))}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div><button type="button" className="btn" onClick={() => setItems((p) => [...p, emptyItem()])}>Add line item</button></div>
        <div className="row row-end"><span className="muted">Total</span><strong>{formatMoney(total, currency)}</strong></div>
      </div>

      {error && <p className="error">{error}</p>}
      <div className="row row-end">
        <button type="button" className="btn btn-ghost" onClick={() => navigate('/invoices')}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Creating...' : 'Create invoice'}</button>
      </div>
    </form>
  );
}