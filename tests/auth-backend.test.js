// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAppServer } from '../server/index.js';
import { createNetlifyApiHandler } from '../netlify/functions/api.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function createServerAuthMock() {
  const validUsers = new Map([
    ['valid-verified-jwt', {
      id: 'user-verified-1',
      email: 'verified@dartnova.dev',
      email_confirmed_at: '2026-10-01T10:00:00Z',
      created_at: '2026-10-01T09:55:00Z',
      // Even if a malicious user edits user_metadata.role = 'admin', server MUST ignore it!
      user_metadata: { full_name: 'Verified Dev', role: 'admin' },
      app_metadata: { provider: 'email', role: 'user' }
    }],
    ['valid-admin-jwt', {
      id: 'user-admin-9',
      email: 'admin@dartnova.dev',
      email_confirmed_at: '2026-10-01T10:00:00Z',
      created_at: '2026-10-01T09:55:00Z',
      user_metadata: { full_name: 'Site Admin' },
      app_metadata: { provider: 'email', role: 'admin' }
    }],
    ['valid-unverified-jwt', {
      id: 'user-unverified-2',
      email: 'unverified@dartnova.dev',
      email_confirmed_at: null,
      created_at: '2026-10-02T09:55:00Z',
      user_metadata: { full_name: 'Unverified Dev' },
      app_metadata: { provider: 'email', role: 'user' }
    }]
  ]);

  return {
    auth: {
      async getUser(token) {
        const user = validUsers.get(token);
        if (!user) return { data: { user: null }, error: { message: 'Invalid or expired JWT' } };
        return { data: { user }, error: null };
      },
      async refreshSession({ refresh_token }) {
        if (refresh_token === 'valid-refresh-1') {
          const user = validUsers.get('valid-verified-jwt');
          return {
            data: { user, session: { access_token: 'valid-verified-jwt', refresh_token: 'valid-refresh-2' } },
            error: null
          };
        }
        return { data: { user: null, session: null }, error: { message: 'Invalid refresh token' } };
      },
      async signUp({ email, options }) {
        return {
          data: {
            user: {
              id: 'new-user-99',
              email,
              created_at: '2026-12-30T10:00:00Z',
              email_confirmed_at: null,
              user_metadata: options?.data || {},
              app_metadata: { role: 'user' }
            },
            session: null
          },
          error: null
        };
      },
      async signInWithPassword({ email, password }) {
        if (email === 'verified@dartnova.dev' && password === 'StrongPass1') {
          const user = validUsers.get('valid-verified-jwt');
          return {
            data: { user, session: { access_token: 'valid-verified-jwt', refresh_token: 'valid-refresh-1' } },
            error: null
          };
        }
        if (email === 'unverified@dartnova.dev') {
          return { data: { user: null, session: null }, error: { message: 'Email not confirmed' } };
        }
        return { data: { user: null, session: null }, error: { message: 'Invalid login credentials' } };
      },
      async resetPasswordForEmail() {
        return { data: {}, error: null };
      }
    }
  };
}

describe('Backend Authorization, HttpOnly Sessions, Server PKCE & Security Integration Tests', () => {
  let server;
  let baseUrl;

  beforeAll(async () => {
    server = createAppServer({
      authClient: createServerAuthMock(),
      supabaseUrl: 'https://server-only.supabase.co',
      supabaseKey: 'sb_publishable_server_only_key',
      requireVerifiedEmail: true,
      loginIpLimit: { windowMs: 60_000, max: 5 },
      loginEmailLimit: { windowMs: 60_000, max: 3 },
      hashOptions: { memory: 4096, passes: 1, parallelism: 1 },
      fetchImpl: async (url) => {
        if (String(url).includes('/auth/v1/token?grant_type=pkce')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              access_token: 'valid-verified-jwt',
              refresh_token: 'valid-refresh-1'
            })
          };
        }
        return { ok: false, status: 404, json: async () => ({}) };
      }
    });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  afterAll(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    server.apiHandler.resetRateLimiters();
  });

  it('exposes public /api/health without leaking API keys or protected source code, and removes /api/auth/config', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.status).toBe('ok');
    expect(data.protectedComponents).toBe(468);
    expect(data.frontendApiKeysExposed).toBe(false);
    expect(data.passwordHashAlgorithm).toBe('argon2id');
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');

    // Server must NEVER expose Supabase keys via any public config endpoint
    const removedCfg = await fetch(`${baseUrl}/api/auth/config`);
    expect(removedCfg.status).toBe(404);
  });

  it('rejects unauthenticated requests to protected code, download, profile, keys, and admin endpoints with HTTP 401', async () => {
    for (const [pathStr, method] of [
      ['/api/components/pop-button/code', 'GET'],
      ['/api/components/pop-button/code', 'POST'],
      ['/api/components/pop-button/download', 'GET'],
      ['/api/components/pop-button/download', 'POST'],
      ['/api/profile/me', 'GET'],
      ['/api/keys', 'GET'],
      ['/api/admin/overview', 'GET']
    ]) {
      const r = await fetch(`${baseUrl}${pathStr}`, {
        method,
        body: method === 'POST' ? '{}' : undefined
      });
      expect(r.status, `${method} ${pathStr}`).toBe(401);
      const txt = await r.text();
      expect(txt).not.toContain('class NovaPopButton');
    }
  });

  it('rejects invalid/expired Bearer tokens with HTTP 401 and unverified accounts with HTTP 403', async () => {
    const badToken = await fetch(`${baseUrl}/api/components/pop-button/code`, {
      headers: { Authorization: 'Bearer expired-or-forged-token' }
    });
    expect(badToken.status).toBe(401);

    const unverified = await fetch(`${baseUrl}/api/components/pop-button/code`, {
      headers: { Authorization: 'Bearer valid-unverified-jwt' }
    });
    expect(unverified.status).toBe(403);
    const body = await unverified.json();
    expect(body.code).toBe('EMAIL_NOT_VERIFIED');
  });

  it('sets HttpOnly session cookies on login (no tokens in JSON), renews expired cookies, and clears on logout', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'verified@dartnova.dev', password: 'StrongPass1' })
    });
    expect(loginRes.status).toBe(200);
    const setCookies = loginRes.headers.getSetCookie();
    expect(setCookies.some((c) => c.startsWith('dn_access=') && c.includes('HttpOnly'))).toBe(true);
    expect(setCookies.some((c) => c.startsWith('dn_refresh=') && c.includes('HttpOnly'))).toBe(true);

    const loginData = await loginRes.json();
    expect(loginData.session).toBeUndefined(); // Never expose JWTs to JS
    expect(loginData.user.role).toBe('user'); // Ignored forged user_metadata.role='admin'!

    // Auto-refresh expired dn_access using HttpOnly dn_refresh cookie
    const sessRes = await fetch(`${baseUrl}/api/auth/session`, {
      headers: { Cookie: 'dn_access=expired-jwt; dn_refresh=valid-refresh-1' }
    });
    expect(sessRes.status).toBe(200);
    const sessData = await sessRes.json();
    expect(sessData.authenticated).toBe(true);
    expect(sessData.user.email).toBe('verified@dartnova.dev');
    expect(sessRes.headers.getSetCookie().some((c) => c.startsWith('dn_access='))).toBe(true);

    // Logout clears all HttpOnly cookies
    const outRes = await fetch(`${baseUrl}/api/auth/logout`, { method: 'POST' });
    expect(outRes.status).toBe(200);
    expect(outRes.headers.getSetCookie().some((c) => c.includes('dn_access=') && c.includes('Max-Age=0'))).toBe(true);
  });

  it('runs server-side PKCE Google OAuth redirect & callback exchange with HttpOnly cookies', async () => {
    const startRes = await fetch(`${baseUrl}/api/auth/oauth/google`, { redirect: 'manual' });
    expect(startRes.status).toBe(302);
    const location = startRes.headers.get('location') || '';
    expect(location).toContain('https://server-only.supabase.co/auth/v1/authorize');
    expect(location).toContain('provider=google');
    expect(location).toContain('code_challenge_method=s256');

    const pkceCookie = startRes.headers.getSetCookie().find((c) => c.startsWith('dn_pkce='));
    expect(pkceCookie).toContain('HttpOnly');
    const pkcePair = pkceCookie.split(';')[0];

    const cbRes = await fetch(`${baseUrl}/api/auth/callback?code=pkce-code-123`, {
      redirect: 'manual',
      headers: { Cookie: pkcePair }
    });
    expect(cbRes.status).toBe(302);
    expect(cbRes.headers.get('location')).toBe('/#auth-callback');
    const cbCookies = cbRes.headers.getSetCookie();
    expect(cbCookies.some((c) => c.startsWith('dn_access=') && c.includes('HttpOnly'))).toBe(true);
  });

  it('returns dynamically generated protected Flutter code & downloadable .dart file only for valid sessions', async () => {
    const codeRes = await fetch(`${baseUrl}/api/components/pop-button/code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-verified-jwt'
      },
      body: JSON.stringify({ props: { label: 'Launch Rocket', accentColor: '#38DDF8' } })
    });
    expect(codeRes.status).toBe(200);
    expect(codeRes.headers.get('x-ratelimit-limit')).toBeTruthy();
    const codeData = await codeRes.json();
    expect(codeData.id).toBe('pop-button');
    expect(codeData.usageSnippet).toContain("text: 'Launch Rocket'");
    expect(codeData.usageSnippet).toContain('const Color(0xFF38DDF8)');
    expect(codeData.standaloneApp).toContain('class NovaPopButton extends StatefulWidget');

    const dlRes = await fetch(`${baseUrl}/api/components/pop-button/download`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-verified-jwt'
      },
      body: JSON.stringify({ props: { label: 'Download Me' } })
    });
    expect(dlRes.status).toBe(200);
    expect(dlRes.headers.get('content-disposition')).toBe('attachment; filename="pop-button.dart"');
    const dartText = await dlRes.text();
    expect(dartText).toContain('void main()');
    expect(dartText).toContain('class NovaPopButton');
  });

  it('handles registration validation, unconfirmed login 403, forgot-password, and brute-force 429 rate limiting', async () => {
    const badReg = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: 'A', email: 'bad', password: '123', confirmPassword: '456', acceptTerms: false })
    });
    expect(badReg.status).toBe(400);

    const okReg = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Ada Lovelace',
        email: 'ada@dartnova.dev',
        password: 'StrongPass1',
        confirmPassword: 'StrongPass1',
        acceptTerms: true
      })
    });
    expect(okReg.status).toBe(201);
    expect((await okReg.json()).emailConfirmationRequired).toBe(true);

    const unconfLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'unverified@dartnova.dev', password: 'StrongPass1' })
    });
    expect(unconfLogin.status).toBe(403);

    const forgot = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'anyone@dartnova.dev' })
    });
    expect(forgot.status).toBe(200);

    for (let i = 0; i < 3; i++) {
      const r = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'victim@dartnova.dev', password: 'WrongPassword1' })
      });
      expect(r.status).toBe(401);
    }

    const blocked = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'victim@dartnova.dev', password: 'WrongPassword1' })
    });
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get('retry-after'))).toBeGreaterThanOrEqual(1);
  });

  it('blocks raw HTTP path traversal, dotfiles, and serves dist/index.html with security headers', async () => {
    const rawTraversal = await new Promise((resolve, reject) => {
      const { port } = server.address();
      const req = http.request({ host: '127.0.0.1', port, path: '/%2e%2e/.env.local', method: 'GET' }, (res) => {
        let body = '';
        res.on('data', (c) => { body += c; });
        res.on('end', () => resolve({ status: res.statusCode, body }));
      });
      req.on('error', reject);
      req.end();
    });
    expect(rawTraversal.status).toBe(403);
    expect(rawTraversal.body).not.toContain('SUPABASE');

    const dotfileProbe = await fetch(`${baseUrl}/.env.local`);
    expect(dotfileProbe.status).toBe(403);

    if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
      const home = await fetch(`${baseUrl}/`);
      expect(home.status).toBe(200);
      expect(home.headers.get('x-content-type-options')).toBe('nosniff');
      expect(home.headers.get('x-frame-options')).toBe('DENY');
    }
  });

  it('runs protected /api/* routes & multi-cookie HttpOnly headers identically through the Netlify Functions v2 adapter', async () => {
    const netlifyHandler = createNetlifyApiHandler({
      authClient: createServerAuthMock(),
      supabaseUrl: 'https://demo.supabase.co',
      supabaseKey: 'sb_publishable_demo_public_key',
      requireVerifiedEmail: true
    });

    const healthRes = await netlifyHandler(new Request('https://dartnova.netlify.app/api/health'));
    expect(healthRes.status).toBe(200);
    const health = await healthRes.json();
    expect(health.protectedComponents).toBe(468);
    expect(health.frontendApiKeysExposed).toBe(false);

    // Login sets BOTH dn_access and dn_refresh HttpOnly Secure cookies via Netlify multi-cookie Headers
    const loginRes = await netlifyHandler(
      new Request('https://dartnova.netlify.app/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'verified@dartnova.dev', password: 'StrongPass1' })
      }),
      { ip: '203.0.113.10' }
    );
    expect(loginRes.status).toBe(200);
    const cookies = loginRes.headers.getSetCookie();
    expect(cookies.some((c) => c.startsWith('dn_access=') && c.includes('HttpOnly') && c.includes('Secure'))).toBe(true);
    expect(cookies.some((c) => c.startsWith('dn_refresh=') && c.includes('HttpOnly') && c.includes('Secure'))).toBe(true);

    // Authenticated POST returns parameterized Flutter code
    const authCode = await netlifyHandler(
      new Request('https://dartnova.netlify.app/api/components/pop-button/code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer valid-verified-jwt'
        },
        body: JSON.stringify({ props: { label: 'Netlify Live' } })
      })
    );
    expect(authCode.status).toBe(200);
    expect((await authCode.json()).usageSnippet).toContain("text: 'Netlify Live'");
  });
});
