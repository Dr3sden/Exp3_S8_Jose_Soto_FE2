// Entorno de Jest que combina jsdom con las API HTTP nativas de Node necesarias para MSW.
const { TestEnvironment } = require('jest-environment-jsdom');
const { TextEncoder, TextDecoder } = require('node:util');
const { ReadableStream, WritableStream, TransformStream } = require('node:stream/web');
const { BroadcastChannel, MessageChannel, MessagePort } = require('node:worker_threads');
const { Blob, File } = require('node:buffer');
const native = { URL, URLSearchParams, fetch, Request, Response, Headers, FormData, AbortController, AbortSignal, structuredClone, TextEncoder, TextDecoder, ReadableStream, WritableStream, TransformStream, BroadcastChannel, MessageChannel, MessagePort, Blob, File, setImmediate, clearImmediate };
module.exports = class FitnessEnvironment extends TestEnvironment {
  // Inicializa jsdom e incorpora las primitivas nativas requeridas por las solicitudes HTTP.
  async setup() {
    await super.setup();
    for (const [key, value] of Object.entries(native)) {
      Object.defineProperty(this.global, key, { value, configurable: true, writable: true });
    }
  }
};
