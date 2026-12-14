import { setupServer } from 'msw/node';
import { handlers } from '../src/mocks/handlers';
// Configura el servidor de pruebas con los mismos manejadores HTTP de la aplicación.
export const server = setupServer(...handlers);
