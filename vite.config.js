import { defineConfig, loadEnv } from 'vite';
import { createApiHandler } from './server/api-handler.js';

function dartNovaApiPlugin(env) {
  const apiHandler = createApiHandler({
    supabaseUrl: env.SUPABASE_URL || env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL,
    supabaseKey:
      env.SUPABASE_PUBLISHABLE_KEY ||
      env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      env.SUPABASE_ANON_KEY ||
      env.VITE_SUPABASE_ANON_KEY ||
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    adminEmails: env.ADMIN_EMAILS || '',
    requireVerifiedEmail: env.REQUIRE_VERIFIED_EMAIL === 'true'
  });

  const attach = (middlewares) => {
    middlewares.use((req, res, next) => {
      if (req.url && req.url.startsWith('/api/')) {
        apiHandler(req, res).catch(next);
        return;
      }
      next();
    });
  };

  return {
    name: 'dartnova-protected-api',
    configureServer(server) {
      attach(server.middlewares);
    },
    configurePreviewServer(server) {
      attach(server.middlewares);
    }
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    root: './',
    base: './',
    plugins: [dartNovaApiPlugin(env)],
    server: {
      port: 3000,
      open: false,
      watch: {
        ignored: ['**/examples/**', '**/.git/**']
      }
    },
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            if (id.includes('src/registry')) {
              return 'catalog-registry';
            }
          }
        }
      }
    },
    test: {
      environment: 'happy-dom'
    }
  };
});
