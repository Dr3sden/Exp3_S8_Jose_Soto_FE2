import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import hooks from 'eslint-plugin-react-hooks';

// Define las reglas de calidad y los entornos de ejecución de la aplicación y sus pruebas.
export default [
  { ignores: ['dist/**', 'coverage/**', 'node_modules/**', 'public/mockServiceWorker.js', 'cypress/screenshots/**', 'cypress/videos/**'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx,cjs}'],
    languageOptions: { ecmaVersion: 'latest', parserOptions: { ecmaFeatures: { jsx: true } }, globals: { ...globals.browser, ...globals.node } },
    plugins: { react, 'react-hooks': hooks },
    settings: { react: { version: '19.1' } },
    rules: { 'react/jsx-uses-vars': 'error', 'react-hooks/rules-of-hooks': 'error', 'react-hooks/exhaustive-deps': 'error', 'no-unused-vars': ['error', { argsIgnorePattern: '^_' }], 'eqeqeq': 'error', 'no-var': 'error', 'prefer-const': 'error' },
  },
  { files: ['tests/**/*.{js,jsx,cjs}'], languageOptions: { globals: globals.jest } },
  { files: ['cypress/**/*.js'], languageOptions: { globals: { ...globals.mocha, cy: 'readonly', Cypress: 'readonly' } } },
];
