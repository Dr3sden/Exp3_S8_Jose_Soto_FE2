import { createRoot } from 'react-dom/client';
import { setupWorker } from 'msw/browser';
import App from './App';
import { handlers } from './mocks/handlers';
import './styles.css';

// Inicia MSW antes de montar React y notifica los fallos de inicialización.
export async function startApp() {
  const root = document.getElementById('root');
  try {
    const worker = setupWorker(...handlers);
    await worker.start({ serviceWorker: { url: new URL('mockServiceWorker.js', document.baseURI).href }, onUnhandledRequest: 'bypass' });
    createRoot(root).render(<App />);
  } catch {
    root.textContent = 'No se pudo iniciar la API simulada. Verifica MSW y recarga la página.';
    root.setAttribute('role', 'alert');
  }
}
