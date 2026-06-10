/**
 * Worker entrypoint using Hono for API routing.
 *
 * Static assets are handled by Cloudflare's asset layer (configured in wrangler.jsonc).
 * Only /_api/* routes reach this worker due to `run_worker_first` config.
 * We use /_api (with underscore) to avoid conflicts with /api/proxy/... proxy paths.
 *
 * ⚠️ CRITICAL: When calling API routes from the frontend, ALWAYS use RELATIVE URLs!
 *
 *    fetch('./_api/health')  ✅ Correct - works in all environments
 *    fetch('/_api/health')   ❌ Wrong - absolute path fails in production
 *
 * The app runs on different base paths in dev vs production, so relative URLs
 * (starting with './') are essential for your API calls to work correctly.
 */

import { Hono } from 'hono';

interface Env {
  ASSETS: Fetcher;
}

const app = new Hono<{ Bindings: Env }>()
  .get('/_api/health', (c) =>
    c.json({ data: { status: 'healthy', timestamp: new Date().toISOString() } }),
  );

// DO NOT EDIT BELOW THIS LINE. THIS EXPORT IS REQUIRED FOR THE WORKER TO RUN.
export default app;
