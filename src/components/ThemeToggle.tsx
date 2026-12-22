import { useState } from 'react';
import { applyTheme, getInitialTheme, type Theme } from '../lib/theme';

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  function toggle() {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    setTheme(next);
  }

  return (
    <button className="btn btn-ghost" onClick={toggle}
      style={{ color: 'var(--color-sidebar-text)', justifyContent: 'flex-start' }}>
      {theme === 'light' ? 'Dark mode' : 'Light mode'}
    </button>
  );
}