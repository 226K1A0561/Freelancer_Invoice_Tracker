import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './auth/AuthProvider';
import { applyTheme, getInitialTheme } from './lib/theme';
import { APP_NAME } from './lib/config';
import './index.css';

// Apply the theme before the first render, so the page never flashes the wrong colors.
applyTheme(getInitialTheme());
document.title = APP_NAME;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);