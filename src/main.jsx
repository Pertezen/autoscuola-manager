import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// ─── Storage Polyfill ─────────────────────────────────────────────────────────
// In Claude.ai, window.storage is provided natively.
// Per il deploy standalone (GitHub Pages), usiamo localStorage come fallback.
if (!window.storage) {
  window.storage = {
    async get(key) {
      const val = localStorage.getItem(`as_${key}`);
      return val !== null ? { key, value: val, shared: false } : null;
    },
    async set(key, value) {
      localStorage.setItem(`as_${key}`, value);
      return { key, value, shared: false };
    },
    async delete(key) {
      localStorage.removeItem(`as_${key}`);
      return { key, deleted: true, shared: false };
    },
    async list(prefix = '') {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k.startsWith('as_')) {
          const realKey = k.slice(3);
          if (realKey.startsWith(prefix)) keys.push(realKey);
        }
      }
      return { keys, prefix, shared: false };
    },
  };
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
