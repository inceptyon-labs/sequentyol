import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerOffline } from '@sequentyol/ui';
import App from './App';
import { migrateLegacyStorage } from './state/migrations';
import './styles/globals.css';

migrateLegacyStorage();

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

if (import.meta.env.PROD) registerOffline();
