import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/globals.css';

// Set initial theme
const savedTheme = localStorage.getItem('sequentyol:theme');
if (savedTheme) {
  try {
    const parsed = JSON.parse(savedTheme);
    document.documentElement.setAttribute('data-theme', parsed.state?.theme || 'light');
  } catch {
    document.documentElement.setAttribute('data-theme', 'light');
  }
} else {
  document.documentElement.setAttribute('data-theme', 'light');
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
