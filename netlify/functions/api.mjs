/**
 * Netlify Functions v2 Adapter for DartNova Server-Side Auth & Protected Code API
 * Mounts server/api-handler.js at /api/* so protected Flutter source code stays server-side on Netlify.
 */

import { Readable } from 'node:stream';
import { createApiHandler } from '../../server/api-handler.js';

export function createNetlifyApiHandler(options = {}) {
  const apiHandler = createApiHandler(options);

  const handler = async (request, context = {}) => {
    const method = (request.method || 'GET').toUpperCase();
    const parsedUrl = new URL(request.url);

    const headers = {};
    request.headers.forEach((value, key) => {
      headers[key.toLowerCase()] = value;
    });

    if (!headers.host) {
      headers.host = parsedUrl.host;
    }
    if (!headers['x-forwarded-proto']) {
      headers['x-forwarded-proto'] = parsedUrl.protocol.replace(':', '');
    }

    const clientIp =
      context?.ip ||
      headers['x-nf-client-connection-ip'] ||
      (headers['x-forwarded-for'] ? headers['x-forwarded-for'].split(',')[0].trim() : '') ||
      '127.0.0.1';

    if (!headers['x-forwarded-for']) {
      headers['x-forwarded-for'] = clientIp;
    }

    const hasBody = method !== 'GET' && method !== 'HEAD';
    const rawBuf = hasBody ? Buffer.from(await request.arrayBuffer()) : Buffer.alloc(0);

    const req = Readable.from(rawBuf.length ? [rawBuf] : []);
    req.method = method;
    req.url = `${parsedUrl.pathname}${parsedUrl.search}`;
    req.headers = headers;
    req.socket = { remoteAddress: clientIp };

    const responseHeaders = new Headers();
    const chunks = [];
    let settled = false;
    let resolveDone;
    const done = new Promise((resolve) => {
      resolveDone = resolve;
    });

    const res = {
      statusCode: 200,
      setHeader(name, value) {
        responseHeaders.set(name, String(value));
      },
      getHeader(name) {
        return responseHeaders.get(name);
      },
      end(chunk) {
        if (chunk !== undefined && chunk !== null) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
        }
        if (!settled) {
          settled = true;
          resolveDone();
        }
      }
    };

    await apiHandler(req, res);
    await done;

    return new Response(Buffer.concat(chunks), {
      status: res.statusCode,
      headers: responseHeaders
    });
  };

  handler.apiHandler = apiHandler;
  return handler;
}

const defaultHandler = createNetlifyApiHandler();

export default defaultHandler;

export const config = {
  path: '/api/*'
};
