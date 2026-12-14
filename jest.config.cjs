// Configura el entorno de pruebas, la instrumentación y los umbrales de cobertura.
module.exports = {
  testEnvironment: '<rootDir>/tests/environment.cjs',
  testEnvironmentOptions: { url: 'http://localhost:5173/', customExportConditions: ['node', 'node-addons'] },
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  testMatch: ['<rootDir>/tests/**/*.test.[jt]s?(x)'],
  transform: { '^.+\\.[cm]?[jt]sx?$': 'babel-jest' },
  // MSW y algunas dependencias publican ESM: Babel las convierte para Jest 29.
  transformIgnorePatterns: [],
  moduleNameMapper: {
    '\\.(css)$': '<rootDir>/tests/mocks/style.cjs',
    '^msw/browser$': '<rootDir>/tests/mocks/mswBrowser.cjs',
  },
  collectCoverageFrom: ['src/**/*.{js,jsx}'],
  coverageProvider: 'babel',
  coverageReporters: ['text', 'text-summary', 'html', 'lcov', 'json-summary'],
  coverageThreshold: { global: { statements: 100, functions: 100, lines: 100 } },
  clearMocks: true,
};
