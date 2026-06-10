import { defineConfig, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { cloudflare } from '@cloudflare/vite-plugin';
import path from 'path';
import { type IncomingMessage, type ServerResponse } from 'http';

export const PORT = 3200;

// VITE_PUBLIC_URL is set by preview_service.py with the correct proxy path for the environment
const basePath = process.env.VITE_PUBLIC_URL ? `${process.env.VITE_PUBLIC_URL}/` : '/';

// Middleware plugin to normalize URLs for the dev server
function basePathRewritePlugin() {
  return {
    name: 'base-path-rewrite',
    enforce: 'pre' as const,
    configureServer(server: ViteDevServer) {
      // Rewrite WebSocket upgrade URLs before Vite's router sees them
      server.httpServer?.prependListener('upgrade', req => {
        if (!req.url) return;

        // Don't rewrite worker API routes - let Cloudflare plugin handle them
        if (req.url.startsWith('/_api')) {
          console.debug(`[WS] skipping rewrite for worker route: ${req.url}`);
          return;
        }

        // If proxy stripped basePath, add it back so Vite's WS router matches
        const basePathWithoutTrailingSlash = basePath.slice(0, -1);
        if (!req.url.startsWith(basePath)) {
          req.url = basePathWithoutTrailingSlash + req.url;
          console.debug(`[WS] rewritten to: ${req.url}`);
        }
      });
      server.middlewares.use((req: IncomingMessage, _res: ServerResponse, next: () => void) => {
        const isWs = req.headers.upgrade?.toLowerCase() === 'websocket';
        console.debug(`[middleware] ${isWs ? 'WS' : 'HTTP'} incoming: ${req.url}`);

        if (req.url === undefined) {
          return next();
        }

        // Don't rewrite worker API routes - let Cloudflare plugin handle them
        if (req.url.startsWith('/_api')) {
          console.debug(`[middleware] skipping rewrite for worker route: ${req.url}`);
          return next();
        }

        // Prepend basePath if not already present
        if (!req.url.startsWith(basePath)) {
          const urlWithoutLeadingSlash = req.url.replace(/^\//, '');
          req.url = `${basePath}${urlWithoutLeadingSlash}`;
          console.debug(`[middleware] rewritten to: ${req.url}`);
        }
        next();
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), basePathRewritePlugin(), cloudflare()],
  base: mode === 'production' ? './' : basePath,
  build: {
    // Skip minification in preview mode or review builds for faster rebuilds and lower memory usage
    minify: process.env.VITE_PREVIEW_MODE === 'true' || process.env.VITE_SKIP_MINIFY === 'true' ? false : true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: PORT,
    host: '0.0.0.0',
    allowedHosts: true,
    hmr: {
      // Disable error overlay — transient workerd errors during code generation
      // create stale overlays that persist after the code is correct. Real errors
      // are caught by the reviewing operation's static analysis (typecheck + build).
      overlay: false,
    },
  },
  // Pre-bundle React at dev server startup to prevent lazy optimization race conditions.
  // Without this, Vite defers dep bundling until the first browser request, which can cause
  // "Invalid hook call" errors if the iframe loads before optimization completes.
  optimizeDeps: {
    include: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'react-dom/client'],
  },
}));
