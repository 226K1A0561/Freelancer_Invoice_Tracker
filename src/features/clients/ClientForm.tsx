import { useState, type FormEvent } from 'react';
import type { Client } from '../../types/models';
import PhoneInput from '../../components/PhoneInput';
import { emailError, phoneError } from '../../lib/validate';
import { saveClient } from './api';

interface Props { client?: Client; onSaved: () => void; onCancel: () => void; }

export default function ClientForm({ client, onSaved, onCancel }: Props) {
  const [form, setForm] = useState({
    name: client?.name ?? '', email: client?.email ?? '',
    phone: client?.phone ?? '', address: client?.address ?? '',
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors([]);
    setSaving(true);
    const email = form.email.trim();

    // Check both, so every problem shows at once.
    const problems = [phoneError(form.phone), await emailError(email)].filter(Boolean);
    if (problems.length) {
      setErrors(problems);
      setSaving(false);
      return;
    }

    try {
      await saveClient({ id: client?.id, ...form, email });
      onSaved();
    } catch (err) {
      setErrors([(err as Error).message]);
      setSaving(false);
    }
  }

  const field = (key: 'name' | 'email' | 'address', label: string, type = 'text') => (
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
        <PhoneInput required value={form.phone} onChange={(phone) => setForm({ ...form, phone })} />
        {field('address', 'Billing address')}
      </div>
      {errors.map((message) => <p key={message} className="error">{message}</p>)}
      <div className="row row-end">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Checking...' : 'Save client'}</button>
      </div>
    </form>
  );
}