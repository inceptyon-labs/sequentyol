import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerOffline } from '@sequentyol/ui';
import App from './App';
import { openLink } from './state/links';
import './styles/globals.css';

const container = document.getElementById('root');
if (!container) throw new Error('Root element not found');

openLink();

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);

if (import.meta.env.PROD) registerOffline();
