import { useState } from 'react';
import { STATUS_LABELS, STATUS_TRANSITIONS, type InvoiceStatus } from '../../lib/config';
import { updateInvoiceStatus } from './api';

interface Props {
  invoiceId: string;
  current: InvoiceStatus;
  onChanged: () => void;
}

export default function StatusSelect({ invoiceId, current, onChanged }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // The current status plus only the statuses it is allowed to move to.
  const options: InvoiceStatus[] = [current, ...STATUS_TRANSITIONS[current]];
  const canChange = STATUS_TRANSITIONS[current].length > 0;

  async function handleChange(next: InvoiceStatus) {
    if (next === current) return;
    setError(null);
    setSaving(true);
    try {
      await updateInvoiceStatus(invoiceId, next);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not change status.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="stack" style={{ gap: '0.35rem' }}>
      <select
        className="select"
        value={current}
        disabled={!canChange || saving}
        onChange={(e) => handleChange(e.target.value as InvoiceStatus)}
        aria-label="Invoice status"
      >
        {options.map((status) => (
          <option key={status} value={status}>{STATUS_LABELS[status]}</option>
        ))}
      </select>
      {error && <p className="error">{error}</p>}
    </div>
  );
}