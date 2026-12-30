/**
 * DartNova Production Full-Stack Server
 * Serves static dist/ assets with security headers & mounts server-side /api/* authorization endpoints.
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApiHandler } from './api-handler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon'
};

/**
 * Lightweight local .env loader (no external dotenv dependency needed).
 */
export function loadLocalEnv(rootDir = ROOT_DIR) {
  for (const name of ['.env.local', '.env']) {
    const filePath = path.join(rootDir, name);
    if (!fs.existsSync(filePath)) continue;
    const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq <= 0) continue;
      const key = line.slice(0, eq).trim();
      const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
}

export function createAppServer(options = {}) {
  const distDir = options.distDir || DIST_DIR;
  const apiHandler = createApiHandler(options);

  const server = http.createServer(async (req, res) => {
    const rawUrl = req.url || '/';
    const rawPathOnly = rawUrl.split('?')[0];
    let decodedRawPath;
    try {
      decodedRawPath = decodeURIComponent(rawPathOnly);
    } catch (_) {
      res.statusCode = 400;
      res.end('Bad Request');
      return;
    }

    if (decodedRawPath.includes('\0') || decodedRawPath.includes('..') || /(^|\/)\.[^/]/.test(decodedRawPath)) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }

    const reqUrl = new URL(rawUrl, `http://${req.headers.host || 'localhost'}`);

    if (reqUrl.pathname.startsWith('/api/')) {
      await apiHandler(req, res);
      return;
    }

    // Serve static build files from dist/ with strict path-traversal protection
    const resolvedDist = path.resolve(distDir);
    const cleanRel = decodedRawPath === '/' ? 'index.html' : decodedRawPath.replace(/^\/+/, '');
    const resolved = path.resolve(resolvedDist, cleanRel);
    if (resolved !== resolvedDist && !resolved.startsWith(resolvedDist + path.sep)) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }

    const targetFile = fs.existsSync(resolved) && fs.statSync(resolved).isFile()
      ? resolved
      : path.join(distDir, 'index.html');

    if (!fs.existsSync(targetFile)) {
      res.statusCode = 503;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('Production build not found. Run `npm run build` first.');
      return;
    }

    const ext = path.extname(targetFile);
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (targetFile.includes(`${path.sep}assets${path.sep}`)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    } else {
      res.setHeader('Cache-Control', 'no-cache');
    }

    fs.createReadStream(targetFile).pipe(res);
  });

  server.apiHandler = apiHandler;
  return server;
}

// Start directly when executed as `node server/index.js`
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  loadLocalEnv();
  const port = Number(process.env.PORT) || 3000;
  const server = createAppServer();
  server.listen(port, () => {
    console.log(`DartNova server listening on http://localhost:${port}`);
  });
}
