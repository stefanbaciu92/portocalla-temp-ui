import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // host: true makes the server reachable from outside its container
  server: { host: true, port: 5555, strictPort: true },
});
