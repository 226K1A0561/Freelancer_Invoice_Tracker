import { useState, type FormEvent } from 'react';
import { useAuth } from '../auth/AuthContext';
import PhoneInput from '../components/PhoneInput';
import { supabase } from '../lib/supabase';
import { emailError, phoneError, splitPhone } from '../lib/validate';

export default function ProfilePage() {
  const { user } = useAuth();
  const meta = user?.user_metadata ?? {};
  const [form, setForm] = useState({
    full_name: String(meta.full_name ?? ''), phone: String(meta.phone ?? ''),
    address: String(meta.address ?? ''), email: user?.email ?? '', password: '',
  });
  const [message, setMessage] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage('Saving...');
    const newEmail = form.email.trim();
    const emailChanged = newEmail !== user?.email;
    const problem = (splitPhone(form.phone)[1] ? phoneError(form.phone) : '')
      || (emailChanged ? await emailError(newEmail) : '');
    if (problem) return setMessage(problem);

    const { error } = await supabase.auth.updateUser({
      data: { full_name: form.full_name, phone: form.phone, address: form.address },
      ...(emailChanged && { email: newEmail }),
      ...(form.password && { password: form.password }),
    });
    setMessage(error ? error.message
      : emailChanged ? 'Saved. Check your inbox to confirm the new email.' : 'Profile saved.');
  }

  const field = (key: 'full_name' | 'email' | 'address' | 'password', label: string, type = 'text') => (
    <label className="field">{label}
      <input className="input" type={type} minLength={type === 'password' ? 6 : undefined}
        required={key === 'email'} value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );

  return (
    <>
      <div className="page-header"><div><h1>Profile</h1><p className="muted">Your account details.</p></div></div>
      <form className="card stack" onSubmit={handleSubmit}>
        <div className="form-grid">
          {field('full_name', 'Full name')}
          {field('email', 'Email', 'email')}
          <PhoneInput value={form.phone} onChange={(phone) => setForm({ ...form, phone })} />
          {field('address', 'Address')}
          {field('password', 'New password (leave blank to keep)', 'password')}
        </div>
        {message && <p className="muted">{message}</p>}
        <div className="row row-end"><button className="btn btn-primary">Save changes</button></div>
      </form>
    </>
  );
}