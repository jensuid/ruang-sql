import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { TokenSheet } from './ui/dev/TokenSheet';

const root = document.getElementById('root');
if (!root) throw new Error('root element missing');

createRoot(root).render(
  <StrictMode>
    <TokenSheet />
  </StrictMode>,
);
