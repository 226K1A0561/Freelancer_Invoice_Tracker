import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { FileText, Users, LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { APP_NAME } from '../lib/config';
import { CURRENCIES, currencyLabel, display, changeCurrency } from '../lib/money';
import { useAuth } from '../auth/AuthContext';
import ThemeToggle from './ThemeToggle';

const NAV_ITEMS = [
  { to: '/invoices', label: 'Invoices', Icon: FileText },
  { to: '/clients', label: 'Clients', Icon: Users },
];

export default function AppLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(localStorage.getItem('sidebar') === 'closed');

  function toggle() {
    localStorage.setItem('sidebar', collapsed ? 'open' : 'closed');
    setCollapsed(!collapsed);
  }

  return (
    <div className={collapsed ? 'app-shell collapsed' : 'app-shell'}>
      <aside className="sidebar">
        <button className="btn btn-ghost" onClick={toggle} aria-label="Toggle sidebar">
          {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
          <span className="label">{APP_NAME}</span>
        </button>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} className="nav-link" title={label}>
              <Icon size={20} /> <span className="label">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <select className="select label" aria-label="Currency" value={display.code}
            onChange={(e) => changeCurrency(e.target.value).catch((err) => alert(err.message))}>
            {CURRENCIES.map((c) => <option key={c} value={c}>{currencyLabel(c)}</option>)}
          </select>
          <a className="label credit" href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer">
            Rates by Exchange Rate API
          </a>
          <ThemeToggle />
          <span className="label credit">{user?.email}</span>
          <button className="btn btn-ghost" title="Sign out"
            onClick={async () => { await signOut(); navigate('/login', { replace: true }); }}>
            <LogOut size={20} /> <span className="label">Sign out</span>
          </button>
        </div>
      </aside>

      <main className="main"><Outlet /></main>
    </div>
  );
}