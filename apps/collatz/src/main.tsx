import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerOffline } from '@sequentyol/ui';
import App from './App';
import { openLink } from './state/links';
import { DEFAULT_NUMBER, useCollatzStore } from './state/store';
import './styles/globals.css';

const container = document.getElementById('root');
if (!container) throw new Error('Root element not found');

openLink();

// Never show an empty canvas on first visit. Done before React draws, so the details do not jump.
const { graph, computeSequence } = useCollatzStore.getState();
if (graph.nodes.size === 0) computeSequence(DEFAULT_NUMBER);

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);

if (import.meta.env.PROD) registerOffline();
