/**
 * DartNova Server-Backed Authentication & Protected Code Client
 * - ZERO API keys, ZERO Supabase URLs, and ZERO auth tokens in frontend bundles or localStorage.
 * - All authentication, OAuth PKCE, session renewal, RBAC role checks, and protected code retrieval
 *   flow through same-origin /api/* endpoints using HttpOnly, SameSite=Lax cookies.
 */

import { syncFavoritesWithServer } from './favorites.js';
import {
  validateLoginInput,
  validateRegistrationInput,
  validateEmail,
  validateResetPasswordInput
} from './auth-validation.js';
import { triggerDartDownload } from './code-generator.js';

export const ALLOWED_OAUTH_PROVIDERS = ['google'];
const PENDING_ACTION_KEY = 'dartnova_pending_auth_action';
const RECENT_STORAGE_PREFIX = 'dartnova_recent_';
const MAX_RECENT_ITEMS = 12;

// In-memory cache of server-unlocked Flutter code (wiped immediately on logout)
const protectedCodeCache = new Map();
let activeAuthCallback = null;

export function clearProtectedCodeCache() {
  protectedCodeCache.clear();
}

/**
 * Remove OAuth / auth error query params while preserving DartNova hash routes.
 */
export function cleanOAuthCallbackUrl(win = window) {
  try {
    const url = new URL(win.location.href);
    const oauthParams = ['code', 'error', 'error_code', 'error_description', 'auth_error'];
    let changed = false;
    for (const key of oauthParams) {
      if (url.searchParams.has(key)) {
        url.searchParams.delete(key);
        changed = true;
      }
    }
    if (changed) {
      const nextUrl = `${url.pathname}${url.search}${url.hash}`;
      win.history.replaceState({}, '', nextUrl);
    }
  } catch (_) {}
}

/**
 * Extract safe, XSS-clean display info from a server-sanitized user profile object.
 */
export function getUserDisplay(user) {
  if (!user) {
    return {
      id: '',
      name: '',
      email: '',
      avatarUrl: '',
      initial: '?',
      createdAt: null,
      emailVerified: false,
      role: 'user'
    };
  }
  const meta = user.user_metadata || {};
  const email = user.email || '';
  const name =
    user.fullName ||
    meta.full_name ||
    meta.name ||
    meta.user_name ||
    (email ? email.split('@')[0] : 'Developer');
  const rawAvatar = user.avatarUrl || meta.avatar_url || meta.picture || '';
  const avatarUrl = typeof rawAvatar === 'string' && /^https:\/\//i.test(rawAvatar) ? rawAvatar : '';
  const initial = (name.trim()[0] || email.trim()[0] || 'D').toUpperCase();
  const role = typeof user.role === 'string' ? user.role : 'user';

  return {
    id: user.id || '',
    name,
    email,
    avatarUrl,
    initial,
    createdAt: user.createdAt || user.created_at || null,
    emailVerified: Boolean(user.emailVerified ?? user.email_confirmed_at),
    role
  };
}

// ============================================================================
// PENDING ACTION STORAGE (PRESERVED ACROSS FULL-PAGE GOOGLE OAUTH REDIRECTS)
// ============================================================================

export function savePendingAuthAction(action) {
  if (!action || typeof action !== 'object') return;
  try {
    const payload = {
      componentId: action.componentId || null,
      action: action.action || 'view-code',
      codeTab: action.codeTab || 'usage',
      savedAt: Date.now()
    };
    sessionStorage.setItem(PENDING_ACTION_KEY, JSON.stringify(payload));
  } catch (_) {}
}

export function getPendingAuthAction() {
  try {
    const raw = sessionStorage.getItem(PENDING_ACTION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.savedAt && Date.now() - parsed.savedAt > 30 * 60 * 1000) {
      sessionStorage.removeItem(PENDING_ACTION_KEY);
      return null;
    }
    return parsed;
  } catch (_) {
    return null;
  }
}

export function clearPendingAuthAction() {
  try {
    sessionStorage.removeItem(PENDING_ACTION_KEY);
  } catch (_) {}
}

// ============================================================================
// MODAL CONTROL & PROGRESSIVE ACCESS GATE
// ============================================================================

export function openAuthModal(store, mode = 'login', notice = '') {
  if (!store) return;
  store.setState({
    authModalOpen: true,
    authModalMode: mode,
    authModalNotice: notice,
    authError: null,
    authSuccess: null
  });
}

export function closeAuthModal(store) {
  if (!store) return;
  store.setState({
    authModalOpen: false,
    authModalNotice: '',
    authError: null,
    authSuccess: null
  });
}

export function requireAuthOrPrompt(store, intent = {}) {
  const user = store?.getState?.()?.user;
  if (user) return true;

  savePendingAuthAction(intent);
  openAuthModal(
    store,
    intent.mode || 'login',
    intent.message || 'Sign in to unlock the code and start building.'
  );
  return false;
}

// ============================================================================
// SERVER-BACKED AUTHENTICATION METHODS (ZERO FRONTEND API KEYS)
// ============================================================================

export async function signInWithOAuth(provider = 'google', { navigate } = {}) {
  if (!ALLOWED_OAUTH_PROVIDERS.includes(provider)) {
    return { ok: false, error: 'Unsupported OAuth provider.' };
  }
  const targetUrl = `/api/auth/oauth/${encodeURIComponent(provider)}`;
  try {
    if (typeof navigate === 'function') {
      navigate(targetUrl);
    } else if (typeof window !== 'undefined' && window.location) {
      window.location.assign(targetUrl);
    }
    return { ok: true, error: null };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to start Google sign-in.' };
  }
}

async function applyAuthenticatedUser(store, user, fetchImpl = fetch) {
  if (!store || !user) return;
  store.setState({
    user,
    authLoading: false,
    authModalOpen: false,
    authModalNotice: '',
    authError: null,
    authSuccess: null
  });
  await Promise.all([
    syncFavoritesWithServer(user, fetchImpl),
    syncRecentComponentsWithServer(user, fetchImpl)
  ]);
  store.setState({ recentComponents: getRecentComponents(user.id) });
  if (typeof activeAuthCallback === 'function') {
    activeAuthCallback(user);
  }
}

export async function signInWithEmail({ email, password }, { store = null, fetchImpl = fetch } = {}) {
  const check = validateLoginInput({ email, password });
  if (!check.valid) {
    return { ok: false, error: 'Please fix the highlighted fields.', fieldErrors: check.errors };
  }

  try {
    const res = await fetchImpl('/api/auth/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: check.normalized.email, password })
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: data.error || 'Invalid email or password.',
        fieldErrors: data.fieldErrors || {}
      };
    }

    if (store && data.user) {
      await applyAuthenticatedUser(store, data.user, fetchImpl);
    }

    return { ok: true, user: data.user, error: null };
  } catch (err) {
    return { ok: false, error: err?.message || 'Network error while signing in.' };
  }
}

export async function registerWithEmail(payload, { store = null, fetchImpl = fetch } = {}) {
  const check = validateRegistrationInput(payload);
  if (!check.valid) {
    return { ok: false, error: 'Please fix the highlighted registration fields.', fieldErrors: check.errors };
  }

  try {
    const res = await fetchImpl('/api/auth/register', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: check.normalized.fullName,
        email: check.normalized.email,
        password: payload.password,
        confirmPassword: payload.confirmPassword,
        acceptTerms: Boolean(payload.acceptTerms),
        redirectOrigin: typeof window !== 'undefined' ? window.location.origin : ''
      })
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: data.error || 'Unable to create account.',
        fieldErrors: data.fieldErrors || {}
      };
    }

    if (store && data.user && !data.emailConfirmationRequired) {
      await applyAuthenticatedUser(store, data.user, fetchImpl);
    }

    return {
      ok: true,
      user: data.user,
      emailConfirmationRequired: Boolean(data.emailConfirmationRequired),
      message: data.message || 'Account created successfully.'
    };
  } catch (err) {
    return { ok: false, error: err?.message || 'Network error while registering.' };
  }
}

export async function requestPasswordReset(email, { fetchImpl = fetch } = {}) {
  const check = validateEmail(email);
  if (!check.valid) {
    return { ok: false, error: check.message, fieldErrors: { email: check.message } };
  }

  try {
    const res = await fetchImpl('/api/auth/forgot-password', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: check.value,
        redirectOrigin: typeof window !== 'undefined' ? window.location.origin : ''
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, status: res.status, error: data.error || 'Unable to send reset link.' };
    }
    return {
      ok: true,
      message: data.message || 'If an account exists for that email, a password reset link has been sent.'
    };
  } catch (err) {
    return { ok: false, error: err?.message || 'Network error requesting password reset.' };
  }
}

export async function completePasswordReset({ password, confirmPassword }, { fetchImpl = fetch } = {}) {
  const check = validateResetPasswordInput({ password, confirmPassword });
  if (!check.valid) {
    return { ok: false, error: 'Please fix the highlighted password fields.', fieldErrors: check.errors };
  }
  try {
    const res = await fetchImpl('/api/auth/reset-password', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password, confirmPassword })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: data.error || 'Unable to update password.', fieldErrors: data.fieldErrors || {} };
    }
    return { ok: true, message: data.message || 'Your password has been updated successfully.' };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to update password.' };
  }
}

export async function signOut(store = null, { fetchImpl = fetch } = {}) {
  clearProtectedCodeCache();
  clearPendingAuthAction();
  try {
    await fetchImpl('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
  } catch (_) {}

  await syncFavoritesWithServer(null, fetchImpl);

  if (store) {
    const updates = { user: null, recentComponents: [], authError: null, authSuccess: null, authModalOpen: false };
    if (store.getState().currentView === 'profile') {
      updates.currentView = 'landing';
      if (typeof window !== 'undefined') window.location.hash = 'landing';
    }
    store.setState(updates);
  }
  return { ok: true, error: null };
}

// ============================================================================
// PROTECTED SOURCE CODE API CLIENT (SERVER-SIDE AUTHORIZATION VIA HTTPONLY COOKIE)
// ============================================================================

export async function fetchProtectedComponentCode(componentId, props = {}, deps = {}) {
  const fetchImpl = deps.fetchImpl || fetch;
  const userScope = deps.userId || 'session';
  const cacheKey = `${userScope}:${componentId}:${JSON.stringify(props || {})}`;
  if (protectedCodeCache.has(cacheKey)) {
    return { ok: true, status: 200, data: protectedCodeCache.get(cacheKey) };
  }

  try {
    const res = await fetchImpl(`/api/components/${encodeURIComponent(componentId)}/code`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ props })
    });

    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        code: payload.code || 'REQUEST_FAILED',
        error: payload.error || 'Unable to load protected source code.'
      };
    }

    protectedCodeCache.set(cacheKey, payload);
    return { ok: true, status: 200, data: payload };
  } catch (err) {
    return { ok: false, status: 0, code: 'NETWORK_ERROR', error: err?.message || 'Network error loading source code.' };
  }
}

export async function downloadProtectedComponentCode(componentId, props = {}, deps = {}) {
  const fetchImpl = deps.fetchImpl || fetch;
  try {
    const res = await fetchImpl(`/api/components/${encodeURIComponent(componentId)}/download`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ props })
    });

    if (!res.ok) {
      const payload = await res.json().catch(() => ({}));
      return { ok: false, status: res.status, error: payload.error || 'Download unauthorized.' };
    }

    const dartCode = await res.text();
    const dl = triggerDartDownload(`${componentId}.dart`, dartCode);
    return { ok: dl.success, status: 200, fileName: dl.fileName };
  } catch (err) {
    return { ok: false, status: 0, error: err?.message || 'Network error downloading source file.' };
  }
}

// ============================================================================
// PERSONAL API KEYS & ADMIN RBAC API CLIENTS
// ============================================================================

export async function listUserApiKeys({ fetchImpl = fetch } = {}) {
  try {
    const res = await fetchImpl('/api/keys', { credentials: 'same-origin' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error || 'Unable to load API keys.', keys: [] };
    return { ok: true, keys: data.keys || [] };
  } catch (_) {
    return { ok: false, error: 'Network error loading API keys.', keys: [] };
  }
}

export async function createUserApiKey({ name, rateLimitPerMin }, { fetchImpl = fetch } = {}) {
  try {
    const res = await fetchImpl('/api/keys', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, rateLimitPerMin })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error || 'Unable to create API key.' };
    return { ok: true, apiKey: data.apiKey, record: data.record, notice: data.notice };
  } catch (_) {
    return { ok: false, error: 'Network error creating API key.' };
  }
}

export async function revokeUserApiKey(keyId, { fetchImpl = fetch } = {}) {
  try {
    const res = await fetchImpl(`/api/keys/${encodeURIComponent(keyId)}`, {
      method: 'DELETE',
      credentials: 'same-origin'
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error || 'Unable to revoke API key.' };
    return { ok: true, record: data.record };
  } catch (_) {
    return { ok: false, error: 'Network error revoking API key.' };
  }
}

export async function fetchAdminOverview({ fetchImpl = fetch } = {}) {
  try {
    const res = await fetchImpl('/api/admin/overview', { credentials: 'same-origin' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, status: res.status, error: data.error || 'Access denied.' };
    return { ok: true, status: 200, data };
  } catch (_) {
    return { ok: false, status: 0, error: 'Network error loading admin overview.' };
  }
}

// ============================================================================
// RECENTLY ACCESSED COMPONENTS TRACKING
// ============================================================================

export function getRecentComponents(userId) {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(`${RECENT_STORAGE_PREFIX}${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => x && typeof x.id === 'string') : [];
  } catch (_) {
    return [];
  }
}

export function recordRecentComponent(componentId, user, fetchImpl = fetch) {
  if (!componentId || !user?.id) return [];
  const existing = getRecentComponents(user.id).filter((item) => item.id !== componentId);
  const next = [{ id: componentId, accessedAt: new Date().toISOString() }, ...existing].slice(0, MAX_RECENT_ITEMS);

  try {
    localStorage.setItem(`${RECENT_STORAGE_PREFIX}${user.id}`, JSON.stringify(next));
  } catch (_) {}

  if (typeof fetchImpl === 'function') {
    Promise.resolve(
      fetchImpl('/api/user/recent', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ componentId })
      })
    ).catch(() => {});
  }

  return next;
}

export async function syncRecentComponentsWithServer(user, fetchImpl = fetch) {
  if (!user?.id || typeof fetchImpl !== 'function') return getRecentComponents(user?.id);
  try {
    const res = await fetchImpl('/api/user/recent', { credentials: 'same-origin' });
    if (!res.ok) return getRecentComponents(user.id);
    const { recent = [] } = await res.json().catch(() => ({}));
    const map = new Map();
    for (const row of recent) {
      if (row?.id) map.set(row.id, row.accessedAt);
    }
    for (const local of getRecentComponents(user.id)) {
      if (!map.has(local.id)) map.set(local.id, local.accessedAt);
    }
    const merged = Array.from(map.entries())
      .map(([id, accessedAt]) => ({ id, accessedAt }))
      .sort((a, b) => (b.accessedAt || '').localeCompare(a.accessedAt || ''))
      .slice(0, MAX_RECENT_ITEMS);
    try {
      localStorage.setItem(`${RECENT_STORAGE_PREFIX}${user.id}`, JSON.stringify(merged));
    } catch (_) {}
    return merged;
  } catch (_) {
    return getRecentComponents(user.id);
  }
}

// ============================================================================
// AUTH INITIALIZATION (HTTPONLY COOKIE SESSION RESTORE + RECOVERY HANDLER)
// ============================================================================

export function initAuth(store, { onAuthenticated = null, fetchImpl = fetch } = {}) {
  activeAuthCallback = onAuthenticated;
  let cancelled = false;

  store.setState({ authLoading: true });

  const bootstrap = async () => {
    // 1. Surface any server OAuth callback error params cleanly
    try {
      const params = new URLSearchParams(window.location.search);
      const errDesc = params.get('auth_error') || params.get('error_description') || params.get('error');
      if (errDesc) {
        store.setState({
          authError: errDesc,
          authModalOpen: true,
          authModalMode: 'login'
        });
        cleanOAuthCallbackUrl(window);
      }
    } catch (_) {}

    // 2. Support implicit hash-fragment password recovery links (exchange -> HttpOnly cookie & strip hash)
    try {
      const hashStr = (window.location.hash || '').replace(/^#/, '');
      if (hashStr.includes('access_token=') && hashStr.includes('type=recovery')) {
        const hashParams = new URLSearchParams(hashStr);
        const accessToken = hashParams.get('access_token') || '';
        const refreshToken = hashParams.get('refresh_token') || '';
        window.history.replaceState({}, '', `${window.location.pathname}#reset-password`);
        if (accessToken) {
          const exRes = await fetchImpl('/api/auth/exchange-recovery', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accessToken, refreshToken })
          });
          if (exRes.ok && !cancelled) {
            const exData = await exRes.json().catch(() => ({}));
            store.setState({
              user: exData.user || null,
              authLoading: false,
              authModalOpen: true,
              authModalMode: 'reset-password',
              authModalNotice: 'Choose a strong new password for your DartNova account.',
              authError: null
            });
            return;
          }
        }
      }
    } catch (_) {}

    // 3. Restore session from HttpOnly cookie via server
    try {
      const res = await fetchImpl('/api/auth/session', { credentials: 'same-origin' });
      const data = await res.json().catch(() => ({}));
      if (cancelled) return;

      const user = data?.authenticated && data?.user ? data.user : null;
      store.setState({ user, authLoading: false });

      if (user) {
        await Promise.all([
          syncFavoritesWithServer(user, fetchImpl),
          syncRecentComponentsWithServer(user, fetchImpl)
        ]);
        if (!cancelled) {
          store.setState({ recentComponents: getRecentComponents(user.id) });
          if (typeof onAuthenticated === 'function') {
            onAuthenticated(user);
          }
        }
      } else {
        store.setState({ recentComponents: [] });
      }
    } catch (_) {
      if (!cancelled) {
        store.setState({ user: null, authLoading: false });
      }
    }
  };

  bootstrap();

  return () => {
    cancelled = true;
    if (activeAuthCallback === onAuthenticated) {
      activeAuthCallback = null;
    }
  };
}
