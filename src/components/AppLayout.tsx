import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { APP_NAME } from '../lib/config';
import { useAuth } from '../auth/AuthContext';
import ThemeToggle from './ThemeToggle';

const NAV_ITEMS = [
  { to: '/invoices', label: 'Invoices' },
  { to: '/clients', label: 'Clients' },
] as const;

export default function AppLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">{APP_NAME}</div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className="nav-link">
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <ThemeToggle />
          <span className="muted" style={{ color: 'var(--color-sidebar-muted)', fontSize: '0.85rem', padding: '0 0.75rem' }}>
            {user?.email}
          </span>
          <button className="btn btn-ghost" onClick={handleSignOut}
            style={{ color: 'var(--color-sidebar-text)', justifyContent: 'flex-start' }}>
            Sign out
          </button>
        </div>
      </aside>

      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}