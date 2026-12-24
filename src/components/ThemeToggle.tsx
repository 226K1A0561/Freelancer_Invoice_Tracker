import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { applyTheme, getInitialTheme, type Theme } from '../lib/theme';

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  function toggle() {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    setTheme(next);
  }

  return (
    <button className="btn btn-ghost" onClick={toggle} title="Change theme">
      {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
      <span className="label">{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
    </button>
  );
}