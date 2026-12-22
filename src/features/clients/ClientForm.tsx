import { useState, type FormEvent } from 'react';
import type { Client } from '../../types/models';
import { saveClient } from './api';

interface Props {
  client?: Client;
  onSaved: () => void;
  onCancel: () => void;
}

export default function ClientForm({ client, onSaved, onCancel }: Props) {
  const [name, setName] = useState(client?.name ?? '');
  const [email, setEmail] = useState(client?.email ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Client name is required.');
      return;
    }

    setSaving(true);
    try {
      await saveClient({
        id: client?.id,
        name: name.trim(),
        email: email.trim() || null,
      });
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card stack" onSubmit={handleSubmit}>
      <h2>{client ? 'Edit client' : 'New client'}</h2>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="client-name">Name</label>
          <input id="client-name" className="input" value={name}
            onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="client-email">Email (optional)</label>
          <input id="client-email" className="input" type="email" value={email}
            onChange={(e) => setEmail(e.target.value)} />
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="row row-end">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save client'}
        </button>
      </div>
    </form>
  );
}