import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { server } from './server';

// Restablece la URL y prepara las API del navegador necesarias para cada prueba.
beforeEach(() => {
  window.history.replaceState(null, '', '/');
  jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  // Simula los métodos del diálogo nativo que jsdom no implementa.
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value() { this.setAttribute('open', ''); } });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value() { this.removeAttribute('open'); } });
});
// Inicia MSW y rechaza las solicitudes sin un manejador definido.
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
// Limpia el DOM, los manejadores temporales, los mocks y el almacenamiento local.
afterEach(() => {
  cleanup();
  server.resetHandlers();
  jest.restoreAllMocks();
  localStorage.clear();
});
// Detiene el servidor MSW al finalizar las pruebas.
afterAll(() => server.close());
