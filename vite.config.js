import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { handleOneMapRouteRequest, handleOneMapSearchRequest } from './server/onemapRouteProxy.js';

const oneMapRouteProxy = () => ({
  name: 'onemap-route-proxy',
  configureServer(server) {
    server.middlewares.use('/api/onemap-route', handleOneMapRouteRequest);
    server.middlewares.use('/api/onemap-search', handleOneMapSearchRequest);
  }
});

export default defineConfig({
  plugins: [react(), oneMapRouteProxy()],
  server: {
    port: 5173
  }
});
