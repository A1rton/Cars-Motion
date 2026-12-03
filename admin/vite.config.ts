import { defineConfig } from 'vite';
export default defineConfig({
  base: '/admin/',
  server: { port: 5174, strictPort: true, proxy: { '/api': 'http://127.0.0.1:3001', '/media': 'http://127.0.0.1:3001' } },
  build: { sourcemap: false },
});
