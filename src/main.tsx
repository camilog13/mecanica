import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import '@fontsource-variable/archivo/wdth.css';
import App from './App';
import { CuentaProvider } from './cuenta/contexto';
import './estilos.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <CuentaProvider>
        <App />
      </CuentaProvider>
    </BrowserRouter>
  </StrictMode>,
);

if (import.meta.env.VITE_NATIVA) {
  // App de las tiendas: los datos ya vienen adentro, no hace falta service worker.
  import('./nativo').then((m) => m.iniciarNativo());
} else if ('serviceWorker' in navigator && import.meta.env.PROD) {
  // En la web, el service worker permite instalar la app y abrir sin conexión las guías ya vistas.
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => undefined); });
}
