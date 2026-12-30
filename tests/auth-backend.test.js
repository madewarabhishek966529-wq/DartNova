import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { createAppServer } from '../server/index.js';

function createServerAuthMock() {
  const validUsers = new Map([
    ['valid-verified-jwt', {
      id: 'user-verified-1',
      email: 'verified@dartnova.dev',
      email_confirmed_at: '2026-10-01T10:00:00Z',
      created_at: '2026-10-01T09:55:00Z',
      user_metadata: { full_name: 'Verified Dev' },
      app_metadata: { provider: 'email' }
    }],
    ['valid-unverified-jwt', {
      id: 'user-unverified-2',
      email: 'unverified@dartnova.dev',
      email_confirmed_at: null,
      created_at: '2026-10-02T09:55:00Z',
      user_metadata: { full_name: 'Unverified Dev' },
      app_metadata: { provider: 'email' }
    }]
  ]);

  return {
    auth: {
      async getUser(token) {
        const user = validUsers.get(token);
        if (!user) return { data: { user: null }, error: { message: 'Invalid or expired JWT' } };
        return { data: { user }, error: null };
      },
      async signUp({ email, options }) {
        return {
          data: {
            user: {
              id: 'new-user-99',
              email,
              created_at: '2026-12-30T10:00:00Z',
              email_confirmed_at: null,
              user_metadata: options?.data || {}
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
            data: { user, session: { access_token: 'valid-verified-jwt', refresh_token: 'refresh-1' } },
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

describe('Backend Authorization, Auth APIs & Security Integration Tests', () => {
  let server;
  let baseUrl;

  beforeAll(async () => {
    server = createAppServer({
      authClient: createServerAuthMock(),
      requireVerifiedEmail: true,
      loginIpLimit: { windowMs: 60_000, max: 5 },
      loginEmailLimit: { windowMs: 60_000, max: 3 }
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

  it('exposes public /api/health without leaking protected source code', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.status).toBe('ok');
    expect(data.protectedComponents).toBe(468);
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
  });

  it('rejects unauthenticated requests to protected code, download, and profile endpoints with HTTP 401', async () => {
    const r1 = await fetch(`${baseUrl}/api/components/pop-button/code`);
    expect(r1.status).toBe(401);
    const b1 = await r1.text();
    expect(b1).not.toContain('class NovaPopButton');

    const r2 = await fetch(`${baseUrl}/api/components/pop-button/code`, { method: 'POST', body: '{}' });
    expect(r2.status).toBe(401);

    const r3 = await fetch(`${baseUrl}/api/components/pop-button/download`, { method: 'POST', body: '{}' });
    expect(r3.status).toBe(401);
    expect(await r3.text()).not.toContain('void main()');

    const r4 = await fetch(`${baseUrl}/api/profile/me`);
    expect(r4.status).toBe(401);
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

    const profileRes = await fetch(`${baseUrl}/api/profile/me`, {
      headers: { Authorization: 'Bearer valid-verified-jwt' }
    });
    expect(profileRes.status).toBe(200);
    const { profile } = await profileRes.json();
    expect(profile.email).toBe('verified@dartnova.dev');
    expect(profile.emailVerified).toBe(true);
  });

  it('handles registration validation, email confirmation, login, and password reset endpoints', async () => {
    // Weak registration rejected with 400
    const badReg = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: 'A', email: 'bad', password: '123', confirmPassword: '456', acceptTerms: false })
    });
    expect(badReg.status).toBe(400);

    // Valid registration returns 201 + emailConfirmationRequired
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
    const regData = await okReg.json();
    expect(regData.emailConfirmationRequired).toBe(true);

    // Valid login returns 200 with session
    const okLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'verified@dartnova.dev', password: 'StrongPass1' })
    });
    expect(okLogin.status).toBe(200);
    const loginData = await okLogin.json();
    expect(loginData.session.access_token).toBe('valid-verified-jwt');

    // Unconfirmed email login returns 403
    const unconfLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'unverified@dartnova.dev', password: 'StrongPass1' })
    });
    expect(unconfLogin.status).toBe(403);

    // Forgot password returns generic 200 anti-enumeration message
    const forgot = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'anyone@dartnova.dev' })
    });
    expect(forgot.status).toBe(200);
  });

  it('enforces brute-force rate limiting with HTTP 429 and Retry-After header', async () => {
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
});
