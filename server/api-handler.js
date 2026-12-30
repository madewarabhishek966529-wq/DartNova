/**
 * DartNova Server-Side Auth & Protected Source Code API Handler
 * Mounted identically in Vite Dev/Preview middleware and production Node HTTP server.
 * Enforces server-side Supabase JWT validation, brute-force rate limiting, and input validation.
 */

import { createClient } from '@supabase/supabase-js';
import { getProtectedComponentCode, getProtectedCatalogCount } from './code-catalog.js';
import { createRateLimiter } from './rate-limit.js';
import {
  validateLoginInput,
  validateRegistrationInput,
  validateEmail
} from '../src/utils/auth-validation.js';

const MAX_BODY_BYTES = 64 * 1024;

function setSecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store');
}

function sendJson(res, status, payload, extraHeaders = {}) {
  setSecurityHeaders(res);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  for (const [k, v] of Object.entries(extraHeaders)) {
    res.setHeader(k, v);
  }
  res.end(JSON.stringify(payload));
}

function resolveSafeOrigin(req, candidateOrigin) {
  const host = req.headers.host || 'localhost:3000';
  const protoHeader = req.headers['x-forwarded-proto'];
  const defaultProto = typeof protoHeader === 'string' && protoHeader.split(',')[0].trim() === 'https' ? 'https' : 'http';
  const fallback = `${defaultProto}://${host}`;
  if (typeof candidateOrigin !== 'string') return fallback;
  try {
    const parsed = new URL(candidateOrigin);
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.host === host) {
      return parsed.origin;
    }
  } catch (_) {}
  return fallback;
}

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || '127.0.0.1';
}

function parseBearerToken(req) {
  const auth = req.headers['authorization'];
  if (typeof auth !== 'string') return null;
  const match = auth.match(/^Bearer\s+([^\s]+)$/i);
  return match ? match[1].trim() : null;
}

async function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Request payload too large.'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject(Object.assign(new Error('Request body must be a JSON object.'), { statusCode: 400 }));
          return;
        }
        resolve(parsed);
      } catch (_) {
        reject(Object.assign(new Error('Invalid JSON payload.'), { statusCode: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function createServerSupabaseClient(supabaseUrl, supabaseKey) {
  if (!supabaseUrl || !supabaseKey) return null;
  return createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  });
}

function formatSafeProfile(user) {
  if (!user) return null;
  const meta = user.user_metadata || {};
  const rawAvatar = typeof meta.avatar_url === 'string' ? meta.avatar_url.trim() : '';
  return {
    id: user.id,
    email: user.email || '',
    fullName: meta.full_name || meta.name || meta.user_name || (user.email ? user.email.split('@')[0] : 'Developer'),
    avatarUrl: /^https:\/\//i.test(rawAvatar) ? rawAvatar : '',
    createdAt: user.created_at || null,
    emailVerified: Boolean(user.email_confirmed_at),
    provider: user.app_metadata?.provider || 'email'
  };
}

function isPublicSupabaseKey(key) {
  if (typeof key !== 'string') return false;
  const trimmed = key.trim();
  if (!trimmed) return false;
  // Never expose Supabase service-role or secret keys to browser clients
  if (/^sb_secret_/i.test(trimmed) || /service_role/i.test(trimmed)) return false;
  return true;
}

export function createApiHandler(options = {}) {
  const supabaseUrl =
    options.supabaseUrl ||
    process.env.VITE_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    '';
  const supabaseKey =
    options.supabaseKey ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    '';
  const requireVerifiedEmail =
    options.requireVerifiedEmail !== undefined
      ? Boolean(options.requireVerifiedEmail)
      : process.env.REQUIRE_VERIFIED_EMAIL === 'true';

  const authClient = options.authClient || createServerSupabaseClient(supabaseUrl, supabaseKey);

  // Separate rate limiters for brute-force auth vs protected code reads
  const loginIpLimiter = createRateLimiter(options.loginIpLimit || { windowMs: 15 * 60 * 1000, max: 12 });
  const loginEmailLimiter = createRateLimiter(options.loginEmailLimit || { windowMs: 15 * 60 * 1000, max: 6 });
  const registerLimiter = createRateLimiter(options.registerLimit || { windowMs: 15 * 60 * 1000, max: 6 });
  const forgotLimiter = createRateLimiter(options.forgotLimit || { windowMs: 15 * 60 * 1000, max: 5 });
  const codeLimiter = createRateLimiter(options.codeLimit || { windowMs: 60 * 1000, max: 90 });

  const verifyRequestUser = async (req, res) => {
    const token = parseBearerToken(req);
    if (!token) {
      sendJson(res, 401, {
        error: 'Sign in to unlock the code and start building.',
        code: 'AUTH_REQUIRED'
      });
      return null;
    }

    if (!authClient) {
      sendJson(res, 503, {
        error: 'Authentication service is not configured on the server.',
        code: 'AUTH_NOT_CONFIGURED'
      });
      return null;
    }

    try {
      const { data, error } = await authClient.auth.getUser(token);
      const user = data?.user || null;
      if (error || !user) {
        sendJson(res, 401, {
          error: 'Your session has expired or is invalid. Please sign in again.',
          code: 'INVALID_SESSION'
        });
        return null;
      }

      if (requireVerifiedEmail && !user.email_confirmed_at) {
        sendJson(res, 403, {
          error: 'Please verify your email address before accessing protected source code.',
          code: 'EMAIL_NOT_VERIFIED'
        });
        return null;
      }

      return user;
    } catch (_) {
      sendJson(res, 401, {
        error: 'Unable to validate authentication token.',
        code: 'TOKEN_VERIFICATION_FAILED'
      });
      return null;
    }
  };

  const handler = async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    const method = (req.method || 'GET').toUpperCase();
    const ip = getClientIp(req);

    // 1. Public Health Endpoint
    if (pathname === '/api/health' && method === 'GET') {
      return sendJson(res, 200, {
        status: 'ok',
        protectedComponents: getProtectedCatalogCount(),
        authConfigured: Boolean(authClient)
      });
    }

    // 1b. Public Client Auth Config Fallback (for runtime-injected env vars on Node hosts)
    if (pathname === '/api/auth/config' && method === 'GET') {
      const safeKey = isPublicSupabaseKey(supabaseKey) ? supabaseKey : '';
      const configured = Boolean(supabaseUrl && safeKey);
      return sendJson(res, 200, {
        configured,
        supabaseUrl: configured ? supabaseUrl : '',
        supabaseKey: configured ? safeKey : ''
      });
    }

    // 2. Server-Validated & Rate-Limited Email Registration
    if (pathname === '/api/auth/register' && method === 'POST') {
      const rl = registerLimiter.check(`reg:${ip}`);
      if (!rl.allowed) {
        return sendJson(
          res,
          429,
          { error: `Too many registration attempts. Please try again in ${rl.retryAfterSec}s.`, code: 'RATE_LIMITED' },
          { 'Retry-After': String(rl.retryAfterSec) }
        );
      }
      if (!authClient) {
        return sendJson(res, 503, { error: 'Authentication service is not configured.', code: 'AUTH_NOT_CONFIGURED' });
      }

      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, err.statusCode || 400, { error: err.message });
      }

      const validation = validateRegistrationInput(body);
      if (!validation.valid) {
        return sendJson(res, 400, { error: 'Please fix the highlighted registration fields.', fieldErrors: validation.errors });
      }

      const origin = resolveSafeOrigin(req, body.redirectOrigin);

      try {
        const { data, error } = await authClient.auth.signUp({
          email: validation.normalized.email,
          password: body.password,
          options: {
            data: { full_name: validation.normalized.fullName },
            emailRedirectTo: `${origin}/`
          }
        });

        if (error) {
          const status = error.status && error.status >= 400 && error.status < 500 ? error.status : 400;
          return sendJson(res, status, { error: error.message || 'Unable to create account.' });
        }

        const emailConfirmationRequired = Boolean(data?.user && !data?.session);
        return sendJson(res, 201, {
          user: formatSafeProfile(data?.user),
          session: data?.session || null,
          emailConfirmationRequired,
          message: emailConfirmationRequired
            ? 'Account created! Check your inbox to verify your email address before signing in.'
            : 'Account created and signed in.'
        });
      } catch (_) {
        return sendJson(res, 502, { error: 'Authentication provider is temporarily unavailable.' });
      }
    }

    // 3. Server-Validated & Brute-Force Rate-Limited Email Login
    if (pathname === '/api/auth/login' && method === 'POST') {
      const ipLimit = loginIpLimiter.check(`login-ip:${ip}`);
      if (!ipLimit.allowed) {
        return sendJson(
          res,
          429,
          { error: `Too many sign-in attempts. Please wait ${ipLimit.retryAfterSec}s before trying again.`, code: 'RATE_LIMITED' },
          { 'Retry-After': String(ipLimit.retryAfterSec) }
        );
      }
      if (!authClient) {
        return sendJson(res, 503, { error: 'Authentication service is not configured.', code: 'AUTH_NOT_CONFIGURED' });
      }

      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, err.statusCode || 400, { error: err.message });
      }

      const validation = validateLoginInput(body);
      if (!validation.valid) {
        return sendJson(res, 400, { error: 'Enter a valid email and password.', fieldErrors: validation.errors });
      }

      const emailLimit = loginEmailLimiter.check(`login-email:${validation.normalized.email}`);
      if (!emailLimit.allowed) {
        return sendJson(
          res,
          429,
          { error: `Account sign-in temporarily throttled. Try again in ${emailLimit.retryAfterSec}s.`, code: 'RATE_LIMITED' },
          { 'Retry-After': String(emailLimit.retryAfterSec) }
        );
      }

      try {
        const { data, error } = await authClient.auth.signInWithPassword({
          email: validation.normalized.email,
          password: body.password
        });

        if (error || !data?.session) {
          const msg = error?.message || 'Invalid email or password.';
          const isUnconfirmed = /confirm/i.test(msg);
          return sendJson(res, isUnconfirmed ? 403 : 401, {
            error: isUnconfirmed ? 'Please verify your email address before signing in.' : msg,
            code: isUnconfirmed ? 'EMAIL_NOT_VERIFIED' : 'INVALID_CREDENTIALS'
          });
        }

        return sendJson(res, 200, {
          user: formatSafeProfile(data.user),
          session: data.session
        });
      } catch (_) {
        return sendJson(res, 502, { error: 'Authentication provider is temporarily unavailable.' });
      }
    }

    // 4. Rate-Limited Forgot Password
    if (pathname === '/api/auth/forgot-password' && method === 'POST') {
      const rl = forgotLimiter.check(`forgot:${ip}`);
      if (!rl.allowed) {
        return sendJson(
          res,
          429,
          { error: `Too many reset requests. Try again in ${rl.retryAfterSec}s.`, code: 'RATE_LIMITED' },
          { 'Retry-After': String(rl.retryAfterSec) }
        );
      }
      if (!authClient) {
        return sendJson(res, 503, { error: 'Authentication service is not configured.', code: 'AUTH_NOT_CONFIGURED' });
      }

      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, err.statusCode || 400, { error: err.message });
      }

      const emailCheck = validateEmail(body.email);
      if (!emailCheck.valid) {
        return sendJson(res, 400, { error: emailCheck.message, fieldErrors: { email: emailCheck.message } });
      }

      const origin = resolveSafeOrigin(req, body.redirectOrigin);

      try {
        await authClient.auth.resetPasswordForEmail(emailCheck.value, {
          redirectTo: `${origin}/#reset-password`
        });
      } catch (_) {
        // Return generic message regardless to avoid email enumeration
      }

      return sendJson(res, 200, {
        message: 'If an account exists for that email, a password reset link has been sent.'
      });
    }

    // 5. Protected User Profile Endpoint
    if (pathname === '/api/profile/me' && method === 'GET') {
      const user = await verifyRequestUser(req, res);
      if (!user) return;
      return sendJson(res, 200, { profile: formatSafeProfile(user) });
    }

    // 6. Protected Flutter/Dart Source Code Endpoint
    const codeMatch = pathname.match(/^\/api\/components\/([a-zA-Z0-9_-]+)\/code$/);
    if (codeMatch && (method === 'GET' || method === 'POST')) {
      const user = await verifyRequestUser(req, res);
      if (!user) return;

      const rl = codeLimiter.check(`code:${user.id}`);
      if (!rl.allowed) {
        return sendJson(
          res,
          429,
          { error: `Code request rate limit reached. Try again in ${rl.retryAfterSec}s.`, code: 'RATE_LIMITED' },
          { 'Retry-After': String(rl.retryAfterSec) }
        );
      }

      let customProps = {};
      if (method === 'POST') {
        try {
          const body = await readJsonBody(req);
          customProps = body.props || {};
        } catch (err) {
          return sendJson(res, err.statusCode || 400, { error: err.message });
        }
      }

      const result = getProtectedComponentCode(codeMatch[1], customProps);
      if (!result) {
        return sendJson(res, 404, { error: 'Component not found.', code: 'NOT_FOUND' });
      }

      return sendJson(res, 200, result);
    }

    // 7. Protected .dart Source Download Endpoint
    const downloadMatch = pathname.match(/^\/api\/components\/([a-zA-Z0-9_-]+)\/download$/);
    if (downloadMatch && (method === 'GET' || method === 'POST')) {
      const user = await verifyRequestUser(req, res);
      if (!user) return;

      const rl = codeLimiter.check(`dl:${user.id}`);
      if (!rl.allowed) {
        return sendJson(
          res,
          429,
          { error: `Download rate limit reached. Try again in ${rl.retryAfterSec}s.`, code: 'RATE_LIMITED' },
          { 'Retry-After': String(rl.retryAfterSec) }
        );
      }

      let customProps = {};
      if (method === 'POST') {
        try {
          const body = await readJsonBody(req);
          customProps = body.props || {};
        } catch (err) {
          return sendJson(res, err.statusCode || 400, { error: err.message });
        }
      }

      const result = getProtectedComponentCode(downloadMatch[1], customProps);
      if (!result) {
        return sendJson(res, 404, { error: 'Component not found.', code: 'NOT_FOUND' });
      }

      setSecurityHeaders(res);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${result.id}.dart"`);
      res.end(result.standaloneApp);
      return;
    }

    return sendJson(res, 404, { error: 'API endpoint not found.', code: 'NOT_FOUND' });
  };

  handler.resetRateLimiters = () => {
    loginIpLimiter.reset();
    loginEmailLimiter.reset();
    registerLimiter.reset();
    forgotLimiter.reset();
    codeLimiter.reset();
  };

  return handler;
}
