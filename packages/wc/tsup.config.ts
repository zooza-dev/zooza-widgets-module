import { defineConfig } from 'tsup';

export default defineConfig([
  // npm builds — core stays an external dependency
  {
    entry: ['src/index.ts', 'src/register.ts'],
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    clean: true,
    target: 'es2019',
  },
  // browser global for <script src> / unpkg / jsdelivr — core bundled in
  {
    entry: { 'zooza-widget': 'src/register.ts' },
    format: ['iife'],
    globalName: 'ZoozaWidgets',
    sourcemap: true,
    target: 'es2019',
    noExternal: ['@zooza/widgets-core'],
    outExtension() {
      return { js: '.global.js' };
    },
  },
]);
