import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    host: '127.0.0.1',
    port: 5173,
    open: false,
  },
  build: {
    target: 'es2020',
    /* Terser keeps `a ? .435 : b` valid — the esbuild minifier can emit
       `a?.435:b` (parsed as optional chaining), which breaks the bundle. */
    minify: 'terser',
    chunkSizeWarningLimit: 1600,
  },
});

