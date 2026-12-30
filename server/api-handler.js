/**
 * DartNova Server-Side Auth, RBAC, API-Key Rate-Limit & Protected Source Code API Handler
 * - Keeps ALL Supabase URLs and API keys 100% server-side (never exposed to browser bundles).
 * - Uses HttpOnly, SameSite=Lax (and Secure on HTTPS) cookies for browser sessions + server-side PKCE OAuth.
 * - Enforces server-side Role-Based Access Control (user / moderator / admin) on every privileged endpoint.
 * - Supports Argon2id-hashed personal API keys (`X-API-Key`) with per-key sliding-window rate limits.
 * - Sanitizes all user input strictly as passive data (blocks SQLi, prototype pollution, Dart/LLM injection).
 */

import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { getProtectedComponentCode, getProtectedCatalogCount } from './code-catalog.js';
import { createRateLimiter } from './rate-limit.js';
import { getActiveHashAlgorithm } from './password-hash.js';
import {
  stripPrototypePollution,
  sanitizeDataText,
  isSafeComponentId,
  isSafeUuid,
  sanitizeComponentProps
} from './input-guard.js';
import { ROLES, isValidRole, parseAdminEmails, resolveServerRole, hasRequiredRole } from './rbac.js';
import { createApiKeyManager } from './api-keys.js';
import {
  validateLoginInput,
  validateRegistrationInput,
  validateEmail,
  validateResetPasswordInput
} from '../src/utils/auth-validation.js';

const MAX_BODY_BYTES = 64 * 1024;
const ACCESS_COOKIE = 'dn_access';
const REFRESH_COOKIE = 'dn_refresh';
const PKCE_COOKIE = 'dn_pkce';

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

function sendRedirect(res, location, extraHeaders = {}) {
  setSecurityHeaders(res);
  res.statusCode = 302;
  res.setHeader('Location', location);
  for (const [k, v] of Object.entries(extraHeaders)) {
    res.setHeader(k, v);
  }
  res.end();
}

function isSecureRequest(req) {
  const protoHeader = req.headers['x-forwarded-proto'];
  if (typeof protoHeader === 'string' && protoHeader.split(',')[0].trim().toLowerCase() === 'https') {
    return true;
  }
  return Boolean(req.socket?.encrypted);
}

function resolveSafeOrigin(req, candidateOrigin) {
  const host = req.headers.host || 'localhost:3000';
  const defaultProto = isSecureRequest(req) ? 'https' : 'http';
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

function parseCookies(req) {
  const raw = req.headers['cookie'];
  const out = {};
  if (typeof raw !== 'string' || !raw.trim()) return out;
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch (_) {
      out[key] = val;
    }
  }
  return out;
}

function serializeCookie(name, value, { maxAge, secure, sameSite = 'Lax' } = {}) {
  const parts = [`${name}=${encodeURIComponent(value)}`, 'Path=/', 'HttpOnly', `SameSite=${sameSite}`];
  if (typeof maxAge === 'number') parts.push(`Max-Age=${maxAge}`);
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

function buildSessionSetCookies(req, session) {
  const secure = isSecureRequest(req);
  const cookies = [];
  if (session?.access_token) {
    cookies.push(serializeCookie(ACCESS_COOKIE, session.access_token, { maxAge: 3600, secure }));
  }
  if (session?.refresh_token) {
    cookies.push(serializeCookie(REFRESH_COOKIE, session.refresh_token, { maxAge: 60 * 60 * 24 * 30, secure }));
  }
  return cookies;
}

function buildClearSessionCookies(req) {
  const secure = isSecureRequest(req);
  return [
    serializeCookie(ACCESS_COOKIE, '', { maxAge: 0, secure }),
    serializeCookie(REFRESH_COOKIE, '', { maxAge: 0, secure }),
    serializeCookie(PKCE_COOKIE, '', { maxAge: 0, secure })
  ];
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
        resolve(stripPrototypePollution(parsed));
      } catch (_) {
        reject(Object.assign(new Error('Invalid JSON payload.'), { statusCode: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function createServerSupabaseClient(supabaseUrl, supabaseKey, accessToken = null) {
  if (!supabaseUrl || !supabaseKey) return null;
  const opts = {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  };
  if (accessToken) {
    opts.global = { headers: { Authorization: `Bearer ${accessToken}` } };
  }
  return createClient(supabaseUrl, supabaseKey, opts);
}

function formatSafeProfile(user, role = ROLES.USER) {
  if (!user) return null;
  const meta = user.user_metadata || {};
  const rawAvatar = typeof meta.avatar_url === 'string' ? meta.avatar_url.trim() : '';
  return {
    id: user.id,
    email: user.email || '',
    fullName: sanitizeDataText(
      meta.full_name || meta.name || meta.user_name || (user.email ? user.email.split('@')[0] : 'Developer'),
      { maxLength: 80 }
    ),
    avatarUrl: /^https:\/\//i.test(rawAvatar) ? rawAvatar : '',
    createdAt: user.created_at || null,
    emailVerified: Boolean(user.email_confirmed_at),
    provider: user.app_metadata?.provider || 'email',
    role: isValidRole(role) ? role : ROLES.USER
  };
}

export function createApiHandler(options = {}) {
  const supabaseUrl =
    options.supabaseUrl ||
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    '';
  const supabaseKey =
    options.supabaseKey ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    '';
  const requireVerifiedEmail =
    options.requireVerifiedEmail !== undefined
      ? Boolean(options.requireVerifiedEmail)
      : process.env.REQUIRE_VERIFIED_EMAIL === 'true';

  const adminEmails = parseAdminEmails(options.adminEmails ?? process.env.ADMIN_EMAILS ?? '');
  const fetchImpl = options.fetchImpl || fetch;

  const authClient = options.authClient || createServerSupabaseClient(supabaseUrl, supabaseKey);
  const createUserClient = (token) => {
    if (typeof options.createUserClient === 'function') return options.createUserClient(token);
    if (options.authClient) return options.authClient;
    return createServerSupabaseClient(supabaseUrl, supabaseKey, token);
  };

  // Authoritative server-side role overrides (in-memory mirror synced with DB public.profiles when migrated)
  const roleOverrides = new Map();
  const apiKeyManager = createApiKeyManager({ hashOptions: options.hashOptions });

  // Rate limiters
  const loginIpLimiter = createRateLimiter(options.loginIpLimit || { windowMs: 15 * 60 * 1000, max: 12 });
  const loginEmailLimiter = createRateLimiter(options.loginEmailLimit || { windowMs: 15 * 60 * 1000, max: 6 });
  const registerLimiter = createRateLimiter(options.registerLimit || { windowMs: 15 * 60 * 1000, max: 6 });
  const forgotLimiter = createRateLimiter(options.forgotLimit || { windowMs: 15 * 60 * 1000, max: 5 });
  const codeLimiterMax = options.codeLimit?.max || 90;
  const codeLimiter = createRateLimiter(options.codeLimit || { windowMs: 60 * 1000, max: codeLimiterMax });
  const invalidKeyLimiter = createRateLimiter(options.invalidKeyLimit || { windowMs: 15 * 60 * 1000, max: 20 });

  const resolveProfileRoleFromDb = async (user, accessToken) => {
    if (roleOverrides.has(user.id)) {
      return roleOverrides.get(user.id);
    }
    const scoped = createUserClient(accessToken);
    if (!scoped?.from) return null;
    try {
      const { data, error } = await scoped
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();
      if (!error && data?.role && isValidRole(data.role)) {
        return data.role;
      }
    } catch (_) {}
    return null;
  };

  /**
   * Unified server-side authentication + RBAC authorization gate.
   * Supports: X-API-Key (with Argon2id check & per-key rate limit), Authorization Bearer JWT, or HttpOnly cookies.
   */
  const authenticateRequest = async (req, res, { allowApiKey = false, allowedRoles = null, silent = false } = {}) => {
    const ip = getClientIp(req);
    const rawApiKey = typeof req.headers['x-api-key'] === 'string' ? req.headers['x-api-key'].trim() : '';

    // Channel 1: X-API-Key (Argon2id verified + dedicated per-API-key rate limit)
    if (rawApiKey) {
      if (!allowApiKey) {
        if (!silent) {
          sendJson(res, 403, { error: 'API keys cannot be used on this endpoint.', code: 'API_KEY_NOT_ALLOWED' });
        }
        return null;
      }

      const keyResult = await apiKeyManager.authenticateAndRateLimit(rawApiKey);
      if (!keyResult.ok) {
        if (keyResult.status === 429) {
          if (!silent) {
            sendJson(
              res,
              429,
              { error: keyResult.error, code: keyResult.code },
              {
                'Retry-After': String(keyResult.rateLimit.retryAfterSec),
                'X-RateLimit-Limit': String(keyResult.rateLimit.limit),
                'X-RateLimit-Remaining': '0'
              }
            );
          }
          return null;
        }

        // Throttle brute-force API key guessing per IP
        const badKeyRl = invalidKeyLimiter.check(`badkey:${ip}`);
        if (!badKeyRl.allowed) {
          if (!silent) {
            sendJson(
              res,
              429,
              { error: `Too many invalid API key attempts. Retry in ${badKeyRl.retryAfterSec}s.`, code: 'RATE_LIMITED' },
              { 'Retry-After': String(badKeyRl.retryAfterSec) }
            );
          }
          return null;
        }

        if (!silent) {
          sendJson(res, 401, { error: keyResult.error, code: keyResult.code });
        }
        return null;
      }

      const role = resolveServerRole(keyResult.user, {
        profileRole: roleOverrides.get(keyResult.user.id) || keyResult.user.role,
        adminEmails
      });

      if (allowedRoles && !hasRequiredRole(role, allowedRoles)) {
        if (!silent) {
          sendJson(res, 403, {
            error: 'Insufficient permissions for this action.',
            code: 'FORBIDDEN_ROLE'
          });
        }
        return null;
      }

      return {
        user: keyResult.user,
        role,
        accessToken: null,
        authType: 'api_key',
        rateLimitHeaders: {
          'X-RateLimit-Limit': String(keyResult.rateLimit.limit),
          'X-RateLimit-Remaining': String(keyResult.rateLimit.remaining)
        },
        setCookies: []
      };
    }

    // Channel 2: Bearer JWT or HttpOnly session cookie
    const cookies = parseCookies(req);
    const bearerToken = parseBearerToken(req);
    let activeToken = bearerToken || cookies[ACCESS_COOKIE] || '';
    const refreshToken = cookies[REFRESH_COOKIE] || '';
    let newSetCookies = [];

    if (!activeToken && !refreshToken) {
      if (!silent) {
        sendJson(res, 401, {
          error: 'Sign in to unlock the code and start building.',
          code: 'AUTH_REQUIRED'
        });
      }
      return null;
    }

    if (!authClient) {
      if (!silent) {
        sendJson(res, 503, {
          error: 'Authentication service is not configured on the server.',
          code: 'AUTH_NOT_CONFIGURED'
        });
      }
      return null;
    }

    let user = null;
    if (activeToken) {
      try {
        const { data, error } = await authClient.auth.getUser(activeToken);
        if (!error && data?.user) {
          user = data.user;
        }
      } catch (_) {}
    }

    // Automatic server-side session renewal using HttpOnly refresh cookie
    if (!user && !bearerToken && refreshToken && typeof authClient.auth.refreshSession === 'function') {
      try {
        const { data, error } = await authClient.auth.refreshSession({ refresh_token: refreshToken });
        if (!error && data?.session?.access_token && data?.user) {
          user = data.user;
          activeToken = data.session.access_token;
          newSetCookies = buildSessionSetCookies(req, data.session);
        }
      } catch (_) {}
    }

    if (!user) {
      if (!silent) {
        const headers = !bearerToken && (cookies[ACCESS_COOKIE] || cookies[REFRESH_COOKIE])
          ? { 'Set-Cookie': buildClearSessionCookies(req) }
          : {};
        sendJson(
          res,
          401,
          { error: 'Your session has expired or is invalid. Please sign in again.', code: 'INVALID_SESSION' },
          headers
        );
      }
      return null;
    }

    if (requireVerifiedEmail && !user.email_confirmed_at) {
      if (!silent) {
        sendJson(res, 403, {
          error: 'Please verify your email address before accessing protected source code.',
          code: 'EMAIL_NOT_VERIFIED'
        });
      }
      return null;
    }

    const dbRole = await resolveProfileRoleFromDb(user, activeToken);
    const role = resolveServerRole(user, { profileRole: dbRole, adminEmails });

    if (allowedRoles && !hasRequiredRole(role, allowedRoles)) {
      if (!silent) {
        sendJson(res, 403, {
          error: 'Administrator or elevated role required for this endpoint.',
          code: 'FORBIDDEN_ROLE'
        });
      }
      return null;
    }

    return {
      user,
      role,
      accessToken: activeToken,
      authType: bearerToken ? 'bearer' : 'cookie',
      rateLimitHeaders: {},
      setCookies: newSetCookies
    };
  };

  const handler = async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    const method = (req.method || 'GET').toUpperCase();
    const ip = getClientIp(req);

    // 1. Public Health Endpoint (ZERO API keys or secrets exposed)
    if (pathname === '/api/health' && method === 'GET') {
      return sendJson(res, 200, {
        status: 'ok',
        protectedComponents: getProtectedCatalogCount(),
        authConfigured: Boolean(authClient),
        passwordHashAlgorithm: getActiveHashAlgorithm(),
        frontendApiKeysExposed: false
      });
    }

    // 2. Server-Side Session Inspection (HttpOnly Cookie -> Sanitized Profile + Role)
    if (pathname === '/api/auth/session' && method === 'GET') {
      const auth = await authenticateRequest(req, res, { silent: true });
      if (!auth) {
        return sendJson(res, 200, { authenticated: false, user: null });
      }
      const extraHeaders = auth.setCookies.length ? { 'Set-Cookie': auth.setCookies } : {};
      return sendJson(
        res,
        200,
        { authenticated: true, user: formatSafeProfile(auth.user, auth.role) },
        extraHeaders
      );
    }

    // 3. Server-Side Google OAuth PKCE Start (ZERO Supabase keys on frontend!)
    if (pathname === '/api/auth/oauth/google' && method === 'GET') {
      if (!supabaseUrl || !supabaseKey) {
        if ((req.headers['accept'] || '').includes('application/json')) {
          return sendJson(res, 503, { error: 'Authentication service is not configured on the server.', code: 'AUTH_NOT_CONFIGURED' });
        }
        return sendRedirect(res, '/?auth_error=' + encodeURIComponent('Authentication service is not configured on the server.') + '#login');
      }

      const origin = resolveSafeOrigin(req);
      const codeVerifier = crypto.randomBytes(32).toString('base64url');
      const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');
      const callbackUrl = `${origin}/api/auth/callback`;
      const authorizeUrl =
        `${supabaseUrl.replace(/\/+$/, '')}/auth/v1/authorize` +
        `?provider=google` +
        `&redirect_to=${encodeURIComponent(callbackUrl)}` +
        `&code_challenge=${encodeURIComponent(codeChallenge)}` +
        `&code_challenge_method=s256` +
        `&access_type=offline` +
        `&prompt=select_account`;

      const pkceCookie = serializeCookie(PKCE_COOKIE, codeVerifier, {
        maxAge: 600,
        secure: isSecureRequest(req),
        sameSite: 'Lax'
      });
      return sendRedirect(res, authorizeUrl, { 'Set-Cookie': pkceCookie });
    }

    // 4. Server-Side OAuth / Recovery PKCE Callback -> Exchanges code on server & sets HttpOnly cookies
    if (pathname === '/api/auth/callback' && method === 'GET') {
      const oauthError = url.searchParams.get('error_description') || url.searchParams.get('error');
      if (oauthError) {
        return sendRedirect(res, `/?auth_error=${encodeURIComponent(sanitizeDataText(oauthError, { maxLength: 180 }))}#login`, {
          'Set-Cookie': serializeCookie(PKCE_COOKIE, '', { maxAge: 0, secure: isSecureRequest(req) })
        });
      }

      const code = url.searchParams.get('code') || '';
      const flowType = url.searchParams.get('type') || '';
      const cookies = parseCookies(req);
      const codeVerifier = cookies[PKCE_COOKIE] || '';

      if (!code || !supabaseUrl || !supabaseKey) {
        return sendRedirect(res, '/?auth_error=' + encodeURIComponent('Authentication callback was incomplete or expired. Please try again.') + '#login');
      }

      try {
        const tokenRes = await fetchImpl(`${supabaseUrl.replace(/\/+$/, '')}/auth/v1/token?grant_type=pkce`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: supabaseKey
          },
          body: JSON.stringify({
            auth_code: code,
            code_verifier: codeVerifier
          })
        });
        const tokenData = await tokenRes.json().catch(() => ({}));

        if (!tokenRes.ok || !tokenData?.access_token) {
          const msg = tokenData?.error_description || tokenData?.msg || 'Unable to complete sign-in.';
          return sendRedirect(res, `/?auth_error=${encodeURIComponent(sanitizeDataText(msg, { maxLength: 180 }))}#login`, {
            'Set-Cookie': serializeCookie(PKCE_COOKIE, '', { maxAge: 0, secure: isSecureRequest(req) })
          });
        }

        const setCookies = [
          ...buildSessionSetCookies(req, tokenData),
          serializeCookie(PKCE_COOKIE, '', { maxAge: 0, secure: isSecureRequest(req) })
        ];
        const targetHash = flowType === 'recovery' ? '#reset-password' : '#auth-callback';
        return sendRedirect(res, `/${targetHash}`, { 'Set-Cookie': setCookies });
      } catch (_) {
        return sendRedirect(res, '/?auth_error=' + encodeURIComponent('Authentication provider temporarily unavailable.') + '#login');
      }
    }

    // 5. Server-Validated & Rate-Limited Email Registration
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
        return sendJson(res, 503, { error: 'Authentication service is not configured on the server.', code: 'AUTH_NOT_CONFIGURED' });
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

      const safeFullName = sanitizeDataText(validation.normalized.fullName, { maxLength: 80 });
      const origin = resolveSafeOrigin(req, body.redirectOrigin);

      try {
        const { data, error } = await authClient.auth.signUp({
          email: validation.normalized.email,
          password: body.password,
          options: {
            data: { full_name: safeFullName },
            emailRedirectTo: `${origin}/api/auth/callback`
          }
        });

        if (error) {
          const status = error.status && error.status >= 400 && error.status < 500 ? error.status : 400;
          return sendJson(res, status, { error: error.message || 'Unable to create account.' });
        }

        const role = resolveServerRole(data?.user, { adminEmails });
        const emailConfirmationRequired = Boolean(data?.user && !data?.session);
        const extraHeaders = data?.session ? { 'Set-Cookie': buildSessionSetCookies(req, data.session) } : {};

        return sendJson(
          res,
          201,
          {
            user: formatSafeProfile(data?.user, role),
            emailConfirmationRequired,
            message: emailConfirmationRequired
              ? 'Account created! Check your inbox to verify your email address before signing in.'
              : 'Account created and signed in.'
          },
          extraHeaders
        );
      } catch (_) {
        return sendJson(res, 502, { error: 'Authentication provider is temporarily unavailable.' });
      }
    }

    // 6. Server-Validated & Brute-Force Rate-Limited Email Login (Sets HttpOnly Cookies)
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
        return sendJson(res, 503, { error: 'Authentication service is not configured on the server.', code: 'AUTH_NOT_CONFIGURED' });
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

        const dbRole = await resolveProfileRoleFromDb(data.user, data.session.access_token);
        const role = resolveServerRole(data.user, { profileRole: dbRole, adminEmails });
        const cookies = buildSessionSetCookies(req, data.session);

        // Tokens are delivered strictly via HttpOnly cookies — never exposed to browser JS
        return sendJson(res, 200, { user: formatSafeProfile(data.user, role) }, { 'Set-Cookie': cookies });
      } catch (_) {
        return sendJson(res, 502, { error: 'Authentication provider is temporarily unavailable.' });
      }
    }

    // 7. Server-Side Logout (Clears HttpOnly Cookies Immediately)
    if (pathname === '/api/auth/logout' && method === 'POST') {
      return sendJson(res, 200, { ok: true }, { 'Set-Cookie': buildClearSessionCookies(req) });
    }

    // 8. Rate-Limited Forgot Password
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
        return sendJson(res, 503, { error: 'Authentication service is not configured on the server.', code: 'AUTH_NOT_CONFIGURED' });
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
        // Generic response avoids account enumeration
      }

      return sendJson(res, 200, {
        message: 'If an account exists for that email, a password reset link has been sent.'
      });
    }

    // 9. Exchange Hash-Fragment Recovery Token -> HttpOnly Cookie (fallback for implicit email reset links)
    if (pathname === '/api/auth/exchange-recovery' && method === 'POST') {
      if (!authClient) {
        return sendJson(res, 503, { error: 'Authentication service is not configured on the server.' });
      }
      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, err.statusCode || 400, { error: err.message });
      }
      const accessToken = typeof body.accessToken === 'string' ? body.accessToken.trim() : '';
      const refreshToken = typeof body.refreshToken === 'string' ? body.refreshToken.trim() : '';
      if (!accessToken) {
        return sendJson(res, 400, { error: 'Missing recovery token.' });
      }
      try {
        const { data, error } = await authClient.auth.getUser(accessToken);
        if (error || !data?.user) {
          return sendJson(res, 401, { error: 'Recovery link is invalid or expired.' });
        }
        const cookies = buildSessionSetCookies(req, { access_token: accessToken, refresh_token: refreshToken });
        const role = resolveServerRole(data.user, { adminEmails });
        return sendJson(res, 200, { ok: true, user: formatSafeProfile(data.user, role) }, { 'Set-Cookie': cookies });
      } catch (_) {
        return sendJson(res, 401, { error: 'Unable to verify recovery token.' });
      }
    }

    // 10. Server-Side Password Reset Update
    if (pathname === '/api/auth/reset-password' && method === 'POST') {
      const auth = await authenticateRequest(req, res, { allowApiKey: false });
      if (!auth) return;

      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, err.statusCode || 400, { error: err.message });
      }

      const check = validateResetPasswordInput(body);
      if (!check.valid) {
        return sendJson(res, 400, { error: 'Please fix the highlighted password fields.', fieldErrors: check.errors });
      }

      try {
        if (supabaseUrl && supabaseKey && !options.authClient) {
          const upd = await fetchImpl(`${supabaseUrl.replace(/\/+$/, '')}/auth/v1/user`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              apikey: supabaseKey,
              Authorization: `Bearer ${auth.accessToken}`
            },
            body: JSON.stringify({ password: body.password })
          });
          const updData = await upd.json().catch(() => ({}));
          if (!upd.ok) {
            return sendJson(res, upd.status || 400, { error: updData?.msg || updData?.message || 'Unable to update password.' });
          }
        } else if (typeof authClient.auth.updateUser === 'function') {
          const { error } = await authClient.auth.updateUser({ password: body.password });
          if (error) return sendJson(res, 400, { error: error.message || 'Unable to update password.' });
        }
        return sendJson(res, 200, { ok: true, message: 'Your password has been updated successfully.' });
      } catch (_) {
        return sendJson(res, 502, { error: 'Unable to update password right now.' });
      }
    }

    // 11. Protected User Profile Endpoint (includes server-verified RBAC role)
    if (pathname === '/api/profile/me' && method === 'GET') {
      const auth = await authenticateRequest(req, res, { allowApiKey: true });
      if (!auth) return;
      const extraHeaders = {
        ...auth.rateLimitHeaders,
        ...(auth.setCookies.length ? { 'Set-Cookie': auth.setCookies } : {})
      };
      return sendJson(res, 200, { profile: formatSafeProfile(auth.user, auth.role) }, extraHeaders);
    }

    // 12. Server-Proxied Favorites & Recent Components (RLS-enforced via user JWT, zero frontend Supabase keys)
    if (pathname === '/api/user/favorites' && (method === 'GET' || method === 'POST')) {
      const auth = await authenticateRequest(req, res, { allowApiKey: false });
      if (!auth) return;
      const scoped = createUserClient(auth.accessToken);
      if (!scoped?.from) return sendJson(res, 200, { favorites: [] });

      if (method === 'GET') {
        try {
          const { data, error } = await scoped
            .from('user_favorites')
            .select('component_id')
            .eq('user_id', auth.user.id);
          if (error) return sendJson(res, 200, { favorites: [] });
          return sendJson(res, 200, { favorites: (data || []).map((r) => r.component_id).filter(isSafeComponentId) });
        } catch (_) {
          return sendJson(res, 200, { favorites: [] });
        }
      }

      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, err.statusCode || 400, { error: err.message });
      }

      const ids = Array.isArray(body.componentIds)
        ? body.componentIds.filter(isSafeComponentId).slice(0, 100)
        : isSafeComponentId(body.componentId)
          ? [body.componentId]
          : [];
      if (!ids.length) {
        return sendJson(res, 400, { error: 'Valid componentId is required.' });
      }

      try {
        await scoped.from('user_favorites').upsert(
          ids.map((component_id) => ({ user_id: auth.user.id, component_id })),
          { onConflict: 'user_id,component_id' }
        );
      } catch (_) {}
      return sendJson(res, 200, { ok: true, componentIds: ids });
    }

    const favDeleteMatch = pathname.match(/^\/api\/user\/favorites\/([a-z0-9-]+)$/);
    if (favDeleteMatch && method === 'DELETE') {
      const auth = await authenticateRequest(req, res, { allowApiKey: false });
      if (!auth) return;
      const compId = favDeleteMatch[1];
      if (!isSafeComponentId(compId)) {
        return sendJson(res, 400, { error: 'Invalid component identifier.' });
      }
      const scoped = createUserClient(auth.accessToken);
      try {
        await scoped?.from?.('user_favorites')?.delete()?.eq('user_id', auth.user.id)?.eq('component_id', compId);
      } catch (_) {}
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/user/recent' && (method === 'GET' || method === 'POST')) {
      const auth = await authenticateRequest(req, res, { allowApiKey: false });
      if (!auth) return;
      const scoped = createUserClient(auth.accessToken);
      if (!scoped?.from) return sendJson(res, 200, { recent: [] });

      if (method === 'GET') {
        try {
          const { data, error } = await scoped
            .from('user_recent_components')
            .select('component_id, accessed_at')
            .eq('user_id', auth.user.id)
            .order('accessed_at', { ascending: false })
            .limit(12);
          if (error) return sendJson(res, 200, { recent: [] });
          return sendJson(res, 200, {
            recent: (data || [])
              .filter((r) => isSafeComponentId(r.component_id))
              .map((r) => ({ id: r.component_id, accessedAt: r.accessed_at }))
          });
        } catch (_) {
          return sendJson(res, 200, { recent: [] });
        }
      }

      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, err.statusCode || 400, { error: err.message });
      }
      if (!isSafeComponentId(body.componentId)) {
        return sendJson(res, 400, { error: 'Valid componentId is required.' });
      }
      try {
        await scoped.from('user_recent_components').upsert(
          { user_id: auth.user.id, component_id: body.componentId, accessed_at: new Date().toISOString() },
          { onConflict: 'user_id,component_id' }
        );
      } catch (_) {}
      return sendJson(res, 200, { ok: true });
    }

    // 13. Argon2id-Hashed Personal API Key Management (per-key rate limits)
    if (pathname === '/api/keys' && method === 'GET') {
      const auth = await authenticateRequest(req, res, { allowApiKey: false });
      if (!auth) return;
      return sendJson(res, 200, { keys: apiKeyManager.listKeysForUser(auth.user.id) });
    }

    if (pathname === '/api/keys' && method === 'POST') {
      const auth = await authenticateRequest(req, res, { allowApiKey: false });
      if (!auth) return;

      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, err.statusCode || 400, { error: err.message });
      }

      // A user can NEVER mint an API key with higher privileges than their server-verified role
      const issued = await apiKeyManager.issueKey({
        userId: auth.user.id,
        email: auth.user.email,
        role: auth.role,
        name: body.name,
        rateLimitPerMin: body.rateLimitPerMin
      });

      if (!issued.ok) {
        return sendJson(res, issued.status || 400, { error: issued.error });
      }

      return sendJson(res, 201, {
        apiKey: issued.plaintextKey,
        record: issued.record,
        notice: 'Copy this API key now. Only its Argon2id hash is stored and it cannot be shown again.'
      });
    }

    const keyDeleteMatch = pathname.match(/^\/api\/keys\/([0-9a-f-]+)$/i);
    if (keyDeleteMatch && method === 'DELETE') {
      const auth = await authenticateRequest(req, res, { allowApiKey: false });
      if (!auth) return;
      const keyId = keyDeleteMatch[1];
      if (!isSafeUuid(keyId)) {
        return sendJson(res, 400, { error: 'Invalid API key ID.' });
      }
      const result = apiKeyManager.revokeKey(keyId, auth.user.id, auth.role === ROLES.ADMIN);
      if (!result.ok) {
        return sendJson(res, result.status, { error: result.error });
      }
      return sendJson(res, 200, { ok: true, record: result.record });
    }

    // 14. Server-Enforced Admin RBAC Endpoints (HTTP 403 for non-admins even via direct API calls!)
    if (pathname === '/api/admin/overview' && method === 'GET') {
      const auth = await authenticateRequest(req, res, { allowApiKey: true, allowedRoles: [ROLES.ADMIN] });
      if (!auth) return;
      return sendJson(
        res,
        200,
        {
          admin: formatSafeProfile(auth.user, auth.role),
          security: {
            passwordHashAlgorithm: getActiveHashAlgorithm(),
            frontendApiKeysExposed: false,
            sessionTransport: 'HttpOnly SameSite=Lax Cookie',
            roleEnforcement: 'server-side',
            protectedComponents: getProtectedCatalogCount(),
            apiKeys: apiKeyManager.getStats()
          }
        },
        auth.rateLimitHeaders
      );
    }

    const adminRoleMatch = pathname.match(/^\/api\/admin\/users\/([a-zA-Z0-9_-]+)\/role$/);
    if (adminRoleMatch && method === 'PATCH') {
      const auth = await authenticateRequest(req, res, { allowApiKey: false, allowedRoles: [ROLES.ADMIN] });
      if (!auth) return;

      const targetUserId = adminRoleMatch[1];
      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, err.statusCode || 400, { error: err.message });
      }

      if (!isValidRole(body.role)) {
        return sendJson(res, 400, {
          error: 'Invalid role. Allowed roles: user, moderator, admin.',
          code: 'INVALID_ROLE'
        });
      }

      roleOverrides.set(targetUserId, body.role);

      // Persist to Supabase profiles when UUID & table available (parameterized PostgREST query)
      if (isSafeUuid(targetUserId)) {
        const scoped = createUserClient(auth.accessToken);
        try {
          await scoped?.from?.('profiles')?.update({ role: body.role })?.eq('id', targetUserId);
        } catch (_) {}
      }

      return sendJson(res, 200, {
        ok: true,
        userId: targetUserId,
        role: body.role
      });
    }

    // 15. Protected Flutter/Dart Source Code Endpoint (Cookie, Bearer JWT, or Rate-Limited X-API-Key)
    const codeMatch = pathname.match(/^\/api\/components\/([^/]+)\/code$/);
    if (codeMatch && (method === 'GET' || method === 'POST')) {
      const rawId = codeMatch[1];
      if (!isSafeComponentId(rawId)) {
        return sendJson(res, 400, { error: 'Invalid component identifier.', code: 'INVALID_COMPONENT_ID' });
      }

      const auth = await authenticateRequest(req, res, { allowApiKey: true });
      if (!auth) return;

      const extraHeaders = {
        ...auth.rateLimitHeaders,
        ...(auth.setCookies.length ? { 'Set-Cookie': auth.setCookies } : {})
      };

      if (auth.authType !== 'api_key') {
        const rl = codeLimiter.check(`code:${auth.user.id}`);
        if (!rl.allowed) {
          return sendJson(
            res,
            429,
            { error: `Code request rate limit reached. Try again in ${rl.retryAfterSec}s.`, code: 'RATE_LIMITED' },
            {
              'Retry-After': String(rl.retryAfterSec),
              'X-RateLimit-Limit': String(codeLimiterMax),
              'X-RateLimit-Remaining': '0'
            }
          );
        }
        extraHeaders['X-RateLimit-Limit'] = String(codeLimiterMax);
        extraHeaders['X-RateLimit-Remaining'] = String(rl.remaining);
      }

      let customProps = {};
      if (method === 'POST') {
        try {
          const body = await readJsonBody(req);
          customProps = sanitizeComponentProps(body.props);
        } catch (err) {
          return sendJson(res, err.statusCode || 400, { error: err.message });
        }
      }

      const result = getProtectedComponentCode(rawId, customProps);
      if (!result) {
        return sendJson(res, 404, { error: 'Component not found.', code: 'NOT_FOUND' });
      }

      return sendJson(res, 200, result, extraHeaders);
    }

    // 16. Protected .dart Source Download Endpoint
    const downloadMatch = pathname.match(/^\/api\/components\/([^/]+)\/download$/);
    if (downloadMatch && (method === 'GET' || method === 'POST')) {
      const rawId = downloadMatch[1];
      if (!isSafeComponentId(rawId)) {
        return sendJson(res, 400, { error: 'Invalid component identifier.', code: 'INVALID_COMPONENT_ID' });
      }

      const auth = await authenticateRequest(req, res, { allowApiKey: true });
      if (!auth) return;

      if (auth.authType !== 'api_key') {
        const rl = codeLimiter.check(`dl:${auth.user.id}`);
        if (!rl.allowed) {
          return sendJson(
            res,
            429,
            { error: `Download rate limit reached. Try again in ${rl.retryAfterSec}s.`, code: 'RATE_LIMITED' },
            { 'Retry-After': String(rl.retryAfterSec) }
          );
        }
      }

      let customProps = {};
      if (method === 'POST') {
        try {
          const body = await readJsonBody(req);
          customProps = sanitizeComponentProps(body.props);
        } catch (err) {
          return sendJson(res, err.statusCode || 400, { error: err.message });
        }
      }

      const result = getProtectedComponentCode(rawId, customProps);
      if (!result) {
        return sendJson(res, 404, { error: 'Component not found.', code: 'NOT_FOUND' });
      }

      setSecurityHeaders(res);
      for (const [k, v] of Object.entries(auth.rateLimitHeaders)) {
        res.setHeader(k, v);
      }
      if (auth.setCookies.length) {
        res.setHeader('Set-Cookie', auth.setCookies);
      }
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
    invalidKeyLimiter.reset();
    apiKeyManager.resetRateLimiters();
  };

  handler.apiKeyManager = apiKeyManager;
  handler.roleOverrides = roleOverrides;

  return handler;
}
