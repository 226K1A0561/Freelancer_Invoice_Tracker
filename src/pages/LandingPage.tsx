import { Link } from 'react-router-dom';
import { Users, FileText, Coins, Mail, ShieldCheck, Activity, ArrowRight } from 'lucide-react';
import { APP_NAME } from '../lib/config';
import { useAuth } from '../auth/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import './landing.css';

const FEATURES = [
  { Icon: Users, title: 'Client records', text: 'Keep each client’s email, phone and billing address in one place.' },
  { Icon: FileText, title: 'Quick invoices', text: 'Add line items and watch the total update as you type.' },
  { Icon: Coins, title: 'Multiple currencies', text: 'Bill in INR, USD, EUR or GBP.' },
  { Icon: Activity, title: 'Status tracking', text: 'Follow every invoice from draft to sent, paid or overdue.' },
  { Icon: Mail, title: 'Email drafts', text: 'Open a filled-in Gmail draft for your client in one click.' },
  { Icon: ShieldCheck, title: 'Private by design', text: 'Each account sees only its own data.' },
];

export default function LandingPage() {
  const { user } = useAuth();
  const to = user ? '/invoices' : '/login';

  return (
    <div className="landing">
      <header className="landing-nav">
        <strong>{APP_NAME}</strong>
        <div className="row">
          <ThemeToggle />
          <Link to={to} className="btn">{user ? 'My invoices' : 'Sign in'}</Link>
        </div>
      </header>

      <section className="hero">
        <div>
          <h1>Send invoices. <span>Get paid.</span></h1>
          <p className="muted">A simple invoice tracker for freelancers who would rather work than chase paperwork.</p>
          <Link to={to} className="btn btn-primary">
            {user ? 'Open invoices' : 'Get started'} <ArrowRight size={18} />
          </Link>
        </div>

        <div className="card preview" aria-hidden="true">
          <div className="preview-row"><span>Sample invoice #12</span><span className="badge badge-paid">Paid</span></div>
          <div className="preview-row"><span>Logo design</span><span>₹12,000</span></div>
          <div className="preview-row"><span>Website banner</span><span>₹4,500</span></div>
          <div className="preview-row"><strong>Total</strong><strong>₹16,500</strong></div>
        </div>
      </section>

      <section className="features">
        {FEATURES.map(({ Icon, title, text }) => (
          <article key={title} className="card feature">
            <Icon size={26} />
            <h2>{title}</h2>
            <p className="muted">{text}</p>
          </article>
        ))}
      </section>
    </div>
  );
}