import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { App } from './App';
import { TokenSheet } from './ui/dev/TokenSheet';

const root = document.getElementById('root');
if (!root) throw new Error('root element missing');

// `/?tokens` renders the design-system sheet itself (T-01 evidence, still useful for review).
const showTokens = new URLSearchParams(window.location.search).has('tokens');

createRoot(root).render(
  <StrictMode>{showTokens ? <TokenSheet /> : <App />}</StrictMode>,
);
