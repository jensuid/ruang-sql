import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { App } from './App';
import { AppErrorBoundary } from './ui/AppErrorBoundary';
import { TokenSheet } from './ui/dev/TokenSheet';

const root = document.getElementById('root');
if (!root) throw new Error('root element missing');

// `/?tokens` renders the design-system sheet itself (T-01 evidence, still useful for review).
const showTokens = new URLSearchParams(window.location.search).has('tokens');

createRoot(root).render(
  <StrictMode>
    <AppErrorBoundary>{showTokens ? <TokenSheet /> : <App />}</AppErrorBoundary>
  </StrictMode>,
);

// Offline reload for the built app. Dev keeps the normal network path.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, {
      scope: import.meta.env.BASE_URL,
    });
  });
}
