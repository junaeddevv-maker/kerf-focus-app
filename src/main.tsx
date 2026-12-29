import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/base.css';
import './styles/app.css';
import { App } from './App';

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // SW registration is optional on unsupported contexts (e.g., file:// preview).
    });
  });
}

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Root container missing');

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
