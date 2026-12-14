import { defineConfig } from 'cypress';

// Define la URL local, el aislamiento, los tiempos y los archivos de pruebas E2E.
export default defineConfig({
  video: false,
  screenshotOnRunFailure: true,
  defaultCommandTimeout: 10000,
  viewportWidth: 1280,
  viewportHeight: 900,
  e2e: { baseUrl: 'http://127.0.0.1:5173', supportFile: false, specPattern: 'cypress/e2e/**/*.cy.js', testIsolation: true },
});
