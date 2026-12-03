import { resolve } from 'node:path';

/** Conserva los globales CommonJS de la aplicación al ejecutar Jest con Nest ESM. */
const jestRuntime = (import.meta as ImportMeta & { jest: typeof jest }).jest;
Object.assign(globalThis, {
  jest: jestRuntime,
  __dirname: resolve(process.cwd(), 'src'),
});
