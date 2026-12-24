import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Wallet, CircleCheck, Clock, TriangleAlert } from 'lucide-react';
import { INVOICE_STATUSES, STATUS_LABELS, type InvoiceStatus } from '../lib/config';
import { convert, displayCurrency } from '../lib/display';
import { formatMoney } from '../lib/format';
import { fetchInvoices } from '../features/invoices/api';
import InvoiceList from '../features/invoices/InvoiceList';
import type { InvoiceSummary } from '../types/models';

type Filter = InvoiceStatus | 'all';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceSummary[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchInvoices().then(setInvoices).catch((err: Error) => setError(err.message));
  }, []);

  // Converts each invoice first, then adds them up.
  const sum = (...statuses: InvoiceStatus[]) => {
    const values = invoices.filter((i) => statuses.includes(i.status)).map((i) => convert(i.total_cents, i.currency));
    if (values.includes(null)) return 'Rates unavailable';
    return formatMoney(values.reduce<number>((t, v) => t + (v ?? 0), 0), displayCurrency);
  };

  const stats = [
    { label: 'Total billed', value: sum('sent', 'paid', 'overdue'), Icon: Wallet, tone: 'sent' },
    { label: 'Paid', value: sum('paid'), Icon: CircleCheck, tone: 'paid' },
    { label: 'Outstanding', value: sum('sent', 'overdue'), Icon: Clock, tone: 'draft' },
    { label: 'Overdue', value: sum('overdue'), Icon: TriangleAlert, tone: 'overdue' },
  ];

  const found = invoices.filter((i) =>
    `#${i.invoice_number} ${i.clients?.name ?? ''}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <div className="page-header">
        <div><h1>Invoices</h1><p className="muted">Track what you have sent and what has been paid.</p></div>
        <Link to="/invoices/new" className="btn btn-primary"><Plus size={18} /> New invoice</Link>
      </div>
      <div className="stats">
        {stats.map(({ label, value, Icon, tone }) => (
          <div key={label} className={`card stat tone-${tone}`}>
            <span className="stat-icon"><Icon size={22} /></span>
            <span className="muted">{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="row toolbar">
        <div className="pills">
          {(['all', ...INVOICE_STATUSES] as Filter[]).map((f) => (
            <button key={f} className={`btn btn-small ${filter === f ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : STATUS_LABELS[f]}
            </button>
          ))}
        </div>
        <input className="input search" placeholder="Search client or number" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {error && <p className="error">{error}</p>}
      <InvoiceList invoices={found} statusFilter={filter} />
    </>
  );
}
