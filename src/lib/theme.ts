export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'invoice-tracker-theme';

// Returns the saved choice, or the operating system's preference if none is saved.
export function getInitialTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// Sets the attribute that the CSS uses to switch palettes.
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(STORAGE_KEY, theme);
}