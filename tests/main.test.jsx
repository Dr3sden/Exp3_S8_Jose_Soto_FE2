import { createRoot } from 'react-dom/client';
import { setupWorker } from 'msw/browser';
import { startApp } from '../src/main';
import { handlers } from '../src/mocks/handlers';

jest.mock('react-dom/client', () => ({ createRoot: jest.fn() }));

// Prepara el contenedor raíz para cada prueba de inicialización.
beforeEach(() => { document.body.innerHTML = '<div id="root"></div>'; });
// Elimina el contenido del DOM después de cada prueba.
afterEach(() => { document.body.innerHTML = ''; });

// Comprueba la configuración del Service Worker y que su inicio preceda al montaje único de React.
test('inicia MSW antes de montar la aplicación React', async () => {
  const render = jest.fn();
  const start = jest.fn().mockResolvedValue(undefined);
  setupWorker.mockReturnValue({ start });
  createRoot.mockReturnValue({ render });
  await startApp();
  expect(setupWorker).toHaveBeenCalledWith(...handlers);
  expect(start).toHaveBeenCalledWith({ serviceWorker: { url: 'http://localhost:5173/mockServiceWorker.js' }, onUnhandledRequest: 'bypass' });
  expect(start.mock.invocationCallOrder[0]).toBeLessThan(render.mock.invocationCallOrder[0]);
  expect(createRoot).toHaveBeenCalledWith(document.getElementById('root'));
  expect(render).toHaveBeenCalledTimes(1);
});

// Simula un fallo al iniciar MSW y verifica el mensaje accesible sin montar React.
test('informa error si el Service Worker no se puede iniciar', async () => {
  setupWorker.mockReturnValue({ start: jest.fn().mockRejectedValue(new Error('Fallo')) });
  await startApp();
  expect(document.getElementById('root')).toHaveAttribute('role', 'alert');
  expect(document.getElementById('root')).toHaveTextContent('No se pudo iniciar la API simulada');
  expect(createRoot).not.toHaveBeenCalled();
});
