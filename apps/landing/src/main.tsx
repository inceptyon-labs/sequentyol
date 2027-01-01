import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerOffline } from '@sequentyol/ui';
import App from './App';
import './styles/globals.css';

const root = document.getElementById('root')!;
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Prerendered HTML is for one path, with the default number. Offline, the HTML
// can also be for another page than the address, so React then starts afresh.
const { pathname, search } = window.location;
const isPrerendered = root.dataset.path === pathname && !new URLSearchParams(search).has('n');
if (isPrerendered) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);

if (import.meta.env.PROD) registerOffline();
