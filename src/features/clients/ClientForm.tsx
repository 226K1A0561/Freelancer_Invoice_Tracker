import { useState, type FormEvent } from 'react';
import type { Client } from '../../types/models';
import { saveClient } from './api';

interface Props { client?: Client; onSaved: () => void; onCancel: () => void; }

export default function ClientForm({ client, onSaved, onCancel }: Props) {
  const [form, setForm] = useState({
    name: client?.name ?? '', email: client?.email ?? '',
    phone: client?.phone ?? '', address: client?.address ?? '',
  });
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await saveClient({ id: client?.id, ...form });
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const field = (key: keyof typeof form, label: string, type = 'text') => (
    <label className="field">{label}
      <input className="input" type={type} required value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );

  return (
    <form className="card stack" onSubmit={handleSubmit}>
      <h2>{client ? 'Edit client' : 'New client'}</h2>
      <div className="form-grid">
        {field('name', 'Name')}
        {field('email', 'Email', 'email')}
        {field('phone', 'Contact number', 'tel')}
        {field('address', 'Billing address')}
      </div>
      {error && <p className="error">{error}</p>}
      <div className="row row-end">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary">Save client</button>
      </div>
    </form>
  );
}