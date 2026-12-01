import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { translateAlertMessage } from './utils/alertTranslator'

// Auto-recover silently when a new Cloudflare deployment replaces old JS chunk hashes
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    const lastReload = Number(sessionStorage.getItem('sahatn_dyn_import_reloaded_at') || 0);
    if (!lastReload || (Date.now() - lastReload) > 15000) {
      event.preventDefault();
      sessionStorage.setItem('sahatn_dyn_import_reloaded_at', String(Date.now()));
      window.location.reload();
    }
  });
}

// Automatically localize any native window.alert() according to selected FR/AR language
if (typeof window !== 'undefined' && typeof window.alert === 'function') {
  const nativeAlert = window.alert.bind(window);
  window.alert = (msg) => nativeAlert(translateAlertMessage(typeof msg === 'string' ? msg : String(msg ?? '')));
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
