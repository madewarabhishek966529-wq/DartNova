/**
 * DartNova Authentication, Session Renewal, Pending-Action Redirect & Protected Code Client
 * Supports real Supabase Google OAuth (PKCE), server-rate-limited Email/Password Login & Registration,
 * Email Verification, Forgot/Reset Password, and server-authorized Flutter source retrieval.
 */

import { createClient } from '@supabase/supabase-js';
import { syncFavoritesWithSupabase } from './favorites.js';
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

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ||
  '';
const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  '';

const NOT_CONFIGURED_MSG =
  'Supabase authentication is not configured. Ensure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are set in .env.local (then restart npm run dev) or in your hosting environment variables.';

function buildSupabaseClient(url, key) {
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: {
      flowType: 'pkce',
      detectSessionInUrl: true,
      persistSession: true,
      autoRefreshToken: true
    }
  });
}

export let supabase = buildSupabaseClient(SUPABASE_URL, SUPABASE_KEY);
let runtimeConfigPromise = null;

/**
 * Resolve Supabase client: prefers explicit injection (tests), build-time Vite env,
 * and falls back to same-origin /api/auth/config for runtime-configured Node servers.
 */
export async function resolveSupabaseClient(explicitClient, fetchImpl = fetch) {
  if (explicitClient !== undefined) return explicitClient;
  if (supabase) return supabase;
  if (typeof fetchImpl !== 'function') return null;

  if (!runtimeConfigPromise) {
    runtimeConfigPromise = (async () => {
      try {
        const res = await fetchImpl('/api/auth/config', { headers: { Accept: 'application/json' } });
        if (!res.ok) return null;
        const cfg = await res.json().catch(() => null);
        if (cfg?.configured && cfg.supabaseUrl && cfg.supabaseKey) {
          supabase = buildSupabaseClient(cfg.supabaseUrl, cfg.supabaseKey);
          return supabase;
        }
        return null;
      } catch (_) {
        return null;
      } finally {
        runtimeConfigPromise = null;
      }
    })();
  }
  return runtimeConfigPromise;
}

// In-memory cache of server-unlocked Flutter code (wiped immediately on logout)
const protectedCodeCache = new Map();
let recentCloudAvailable = true;

export function isAuthConfigured(client = supabase) {
  return Boolean(client);
}

export function clearProtectedCodeCache() {
  protectedCodeCache.clear();
}

/**
 * Remove OAuth PKCE query params (?code=, ?error=) while preserving DartNova hash routes.
 */
export function cleanOAuthCallbackUrl(win = window) {
  try {
    const url = new URL(win.location.href);
    const oauthParams = ['code', 'error', 'error_code', 'error_description'];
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
 * Extract safe, XSS-clean display info from a Supabase user object.
 */
export function getUserDisplay(user) {
  if (!user) {
    return { id: '', name: '', email: '', avatarUrl: '', initial: '?', createdAt: null, emailVerified: false };
  }
  const meta = user.user_metadata || {};
  const email = typeof user.email === 'string' ? user.email : '';
  const name =
    (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
    (typeof meta.name === 'string' && meta.name.trim()) ||
    (typeof meta.user_name === 'string' && meta.user_name.trim()) ||
    (email ? email.split('@')[0] : 'Developer');
  const rawAvatar = typeof meta.avatar_url === 'string' ? meta.avatar_url.trim() : '';
  const avatarUrl = /^https:\/\//i.test(rawAvatar) ? rawAvatar : '';
  const initial = (name[0] || 'D').toUpperCase();
  return {
    id: user.id || '',
    name,
    email,
    avatarUrl,
    initial,
    createdAt: user.created_at || null,
    emailVerified: Boolean(user.email_confirmed_at)
  };
}

// ============================================================================
// PENDING ACTION & POST-LOGIN REDIRECT ENGINE
// ============================================================================

export function savePendingAuthAction(actionObj) {
  if (!actionObj || typeof actionObj !== 'object') return;
  try {
    sessionStorage.setItem(
      PENDING_ACTION_KEY,
      JSON.stringify({
        componentId: actionObj.componentId || null,
        action: actionObj.action || 'view-code',
        codeTab: actionObj.codeTab || 'usage',
        message: actionObj.message || 'Sign in to unlock the code and start building.',
        savedAt: Date.now()
      })
    );
  } catch (_) {}
}

export function getPendingAuthAction() {
  try {
    const raw = sessionStorage.getItem(PENDING_ACTION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    // Expire stale pending intents after 30 minutes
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

/**
 * Gate any protected action (Get Code, Copy Code, Download, DartPad, Profile).
 * Returns true if user is authenticated; otherwise saves intended action, opens auth modal, and returns false.
 */
export function requireAuthOrPrompt(store, pendingAction = {}) {
  if (store.getState().user) return true;
  const notice = pendingAction.message || 'Sign in to unlock the code and start building.';
  savePendingAuthAction({ ...pendingAction, message: notice });
  store.setState({
    authModalOpen: true,
    authModalMode: pendingAction.mode || 'login',
    authModalNotice: notice,
    authError: null,
    authSuccess: null
  });
  return false;
}

export function openAuthModal(store, mode = 'login', notice = '') {
  store.setState({
    authModalOpen: true,
    authModalMode: mode,
    authModalNotice: notice,
    authError: null,
    authSuccess: null
  });
}

export function closeAuthModal(store) {
  store.setState({
    authModalOpen: false,
    authError: null,
    authSuccess: null
  });
}

// ============================================================================
// AUTHENTICATION METHODS (GOOGLE PKCE + SERVER-VALIDATED EMAIL/PASSWORD)
// ============================================================================

export async function signInWithOAuth(provider = 'google', client, { fetchImpl = fetch } = {}) {
  if (!ALLOWED_OAUTH_PROVIDERS.includes(provider)) {
    return { ok: false, error: 'Unsupported OAuth provider.' };
  }
  const activeClient = await resolveSupabaseClient(client, fetchImpl);
  if (!activeClient) {
    return { ok: false, error: NOT_CONFIGURED_MSG };
  }
  try {
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const { error } = await activeClient.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo,
        queryParams: { access_type: 'offline', prompt: 'select_account' }
      }
    });
    if (error) return { ok: false, error: error.message || 'Google sign-in failed.' };
    return { ok: true, error: null };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to start Google sign-in.' };
  }
}

export async function signInWithEmail({ email, password }, { client, fetchImpl = fetch } = {}) {
  const check = validateLoginInput({ email, password });
  if (!check.valid) {
    return { ok: false, error: 'Please fix the highlighted fields.', fieldErrors: check.errors };
  }
  const activeClient = await resolveSupabaseClient(client, fetchImpl);
  if (!activeClient) {
    return { ok: false, error: NOT_CONFIGURED_MSG };
  }

  try {
    const res = await fetchImpl('/api/auth/login', {
      method: 'POST',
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

    if (data.session?.access_token && data.session?.refresh_token) {
      await activeClient.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token
      });
    }

    return { ok: true, user: data.user, session: data.session, error: null };
  } catch (err) {
    return { ok: false, error: err?.message || 'Network error while signing in.' };
  }
}

export async function registerWithEmail(payload, { client, fetchImpl = fetch } = {}) {
  const check = validateRegistrationInput(payload);
  if (!check.valid) {
    return { ok: false, error: 'Please fix the highlighted registration fields.', fieldErrors: check.errors };
  }
  const activeClient = await resolveSupabaseClient(client, fetchImpl);
  if (!activeClient) {
    return { ok: false, error: NOT_CONFIGURED_MSG };
  }

  try {
    const res = await fetchImpl('/api/auth/register', {
      method: 'POST',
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

    if (data.session?.access_token && data.session?.refresh_token) {
      await activeClient.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token
      });
    }

    return {
      ok: true,
      user: data.user,
      session: data.session,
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

export async function completePasswordReset({ password, confirmPassword }, client, { fetchImpl = fetch } = {}) {
  const check = validateResetPasswordInput({ password, confirmPassword });
  if (!check.valid) {
    return { ok: false, error: 'Please fix the highlighted password fields.', fieldErrors: check.errors };
  }
  const activeClient = await resolveSupabaseClient(client, fetchImpl);
  if (!activeClient) {
    return { ok: false, error: NOT_CONFIGURED_MSG };
  }
  try {
    const { error } = await activeClient.auth.updateUser({ password });
    if (error) return { ok: false, error: error.message || 'Unable to update password.' };
    return { ok: true, message: 'Your password has been updated successfully.' };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to update password.' };
  }
}

export async function signOut(store = null, client) {
  clearProtectedCodeCache();
  clearPendingAuthAction();
  const activeClient = client !== undefined ? client : supabase;
  try {
    if (activeClient) {
      const { error } = await activeClient.auth.signOut();
      if (error) return { ok: false, error: error.message || 'Sign-out failed.' };
    }
    if (store) {
      const updates = { user: null, authError: null, authSuccess: null, authModalOpen: false };
      if (store.getState().currentView === 'profile') {
        updates.currentView = 'landing';
        if (typeof window !== 'undefined') window.location.hash = 'landing';
      }
      store.setState(updates);
    }
    return { ok: true, error: null };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to sign out.' };
  }
}

// ============================================================================
// PROTECTED SOURCE CODE API CLIENT (SERVER-SIDE AUTHORIZATION + SESSION RENEWAL)
// ============================================================================

async function getActiveSessionToken(client = supabase) {
  if (!client) return null;
  try {
    const { data } = await client.auth.getSession();
    return {
      token: data?.session?.access_token || null,
      userId: data?.session?.user?.id || null
    };
  } catch (_) {
    return { token: null, userId: null };
  }
}

async function fetchWithSessionRenewal(url, bodyObj, { client = supabase, fetchImpl = fetch } = {}) {
  const sessionInfo = await getActiveSessionToken(client);
  if (!sessionInfo?.token) {
    return { res: null, status: 401, code: 'AUTH_REQUIRED', error: 'Sign in to unlock the code and start building.' };
  }

  const doRequest = (token) =>
    fetchImpl(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(bodyObj || {})
    });

  let res = await doRequest(sessionInfo.token);

  // Attempt one automatic session renewal if access token just expired
  if (res.status === 401 && client?.auth?.refreshSession) {
    try {
      const { data: refreshed } = await client.auth.refreshSession();
      const freshToken = refreshed?.session?.access_token;
      if (freshToken) {
        res = await doRequest(freshToken);
      }
    } catch (_) {}
  }

  return { res, status: res.status, userId: sessionInfo.userId };
}

export async function fetchProtectedComponentCode(componentId, props = {}, deps = {}) {
  const fetchImpl = deps.fetchImpl || fetch;
  const client = await resolveSupabaseClient(deps.client, fetchImpl);

  const sessionInfo = await getActiveSessionToken(client);
  if (!sessionInfo?.token) {
    return { ok: false, status: 401, code: 'AUTH_REQUIRED', error: 'Sign in to unlock the code and start building.' };
  }

  const cacheKey = `${sessionInfo.userId}:${componentId}:${JSON.stringify(props || {})}`;
  if (protectedCodeCache.has(cacheKey)) {
    return { ok: true, status: 200, data: protectedCodeCache.get(cacheKey) };
  }

  try {
    const attempt = await fetchWithSessionRenewal(
      `/api/components/${encodeURIComponent(componentId)}/code`,
      { props },
      { client, fetchImpl }
    );
    if (!attempt.res) {
      return { ok: false, status: 401, code: attempt.code, error: attempt.error };
    }

    const payload = await attempt.res.json().catch(() => ({}));
    if (!attempt.res.ok) {
      return {
        ok: false,
        status: attempt.res.status,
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
  const client = await resolveSupabaseClient(deps.client, fetchImpl);

  try {
    const attempt = await fetchWithSessionRenewal(
      `/api/components/${encodeURIComponent(componentId)}/download`,
      { props },
      { client, fetchImpl }
    );
    if (!attempt.res) {
      return { ok: false, status: 401, error: attempt.error };
    }
    if (!attempt.res.ok) {
      const payload = await attempt.res.json().catch(() => ({}));
      return { ok: false, status: attempt.res.status, error: payload.error || 'Download unauthorized.' };
    }

    const dartCode = await attempt.res.text();
    const dl = triggerDartDownload(`${componentId}.dart`, dartCode);
    return { ok: dl.success, status: 200, fileName: dl.fileName };
  } catch (err) {
    return { ok: false, status: 0, error: err?.message || 'Unable to download source file.' };
  }
}

// ============================================================================
// RECENTLY ACCESSED COMPONENTS TRACKER (USER DASHBOARD)
// ============================================================================

export function getRecentComponents(userId) {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(`${RECENT_STORAGE_PREFIX}${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(item => item && typeof item.id === 'string') : [];
  } catch (_) {
    return [];
  }
}

export function recordRecentComponent(componentId, user, client = supabase) {
  if (!componentId || !user?.id) return [];
  const key = `${RECENT_STORAGE_PREFIX}${user.id}`;
  const now = new Date().toISOString();
  const current = getRecentComponents(user.id).filter(item => item.id !== componentId);
  const next = [{ id: componentId, accessedAt: now }, ...current].slice(0, MAX_RECENT_ITEMS);

  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch (_) {}

  if (client && recentCloudAvailable) {
    Promise.resolve(
      client
        .from('user_recent_components')
        .upsert({ user_id: user.id, component_id: componentId, accessed_at: now }, { onConflict: 'user_id,component_id' })
    )
      .then(({ error }) => {
        if (error && (error.code === '42P01' || error.code === 'PGRST205')) {
          recentCloudAvailable = false;
        }
      })
      .catch(() => {});
  }

  return next;
}

export async function syncRecentComponentsWithSupabase(user, client = supabase) {
  if (!user?.id || !client || !recentCloudAvailable) return getRecentComponents(user?.id);
  try {
    const { data, error } = await client
      .from('user_recent_components')
      .select('component_id, accessed_at')
      .eq('user_id', user.id)
      .order('accessed_at', { ascending: false })
      .limit(MAX_RECENT_ITEMS);

    if (error) {
      if (error.code === '42P01' || error.code === 'PGRST205') recentCloudAvailable = false;
      return getRecentComponents(user.id);
    }

    const local = getRecentComponents(user.id);
    const mergedMap = new Map();
    for (const row of data || []) {
      if (row.component_id) mergedMap.set(row.component_id, { id: row.component_id, accessedAt: row.accessed_at });
    }
    for (const item of local) {
      if (!mergedMap.has(item.id)) mergedMap.set(item.id, item);
    }
    const merged = Array.from(mergedMap.values())
      .sort((a, b) => new Date(b.accessedAt || 0) - new Date(a.accessedAt || 0))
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
// AUTH INITIALIZATION & POST-LOGIN REDIRECT HANDLER
// ============================================================================

export function initAuth(store, { client, onAuthenticated = null, fetchImpl = fetch } = {}) {
  let cancelled = false;
  let unsubscribe = null;

  const startWithClient = (activeClient) => {
    if (cancelled) return;
    if (!activeClient) {
      store.setState({ user: null, authLoading: false, authError: null });
      return;
    }

    store.setState({ authLoading: true });

    // Surface OAuth callback error params cleanly
    try {
      const params = new URLSearchParams(window.location.search);
      const errDesc = params.get('error_description') || params.get('error');
      if (errDesc) {
        store.setState({
          authError: errDesc,
          authModalOpen: true,
          authModalMode: 'login'
        });
        cleanOAuthCallbackUrl(window);
      }
    } catch (_) {}

    const handleUserSession = async (user, event = '') => {
      const prevUserId = store.getState().user?.id || null;
      const nextUserId = user?.id || null;

      if (prevUserId && prevUserId !== nextUserId) {
        clearProtectedCodeCache();
      }

      if (event === 'PASSWORD_RECOVERY') {
        store.setState({
          user,
          authLoading: false,
          authModalOpen: true,
          authModalMode: 'reset-password',
          authModalNotice: 'Choose a strong new password for your DartNova account.',
          authError: null
        });
        return;
      }

      const updates = {
        user,
        authLoading: false,
        authError: null
      };

      if (user && !prevUserId) {
        updates.authModalOpen = false;
        updates.authModalNotice = '';
      }

      store.setState(updates);
      cleanOAuthCallbackUrl(window);

      if (user) {
        await Promise.all([
          syncFavoritesWithSupabase(user, activeClient),
          syncRecentComponentsWithSupabase(user, activeClient)
        ]);
        const recents = getRecentComponents(user.id);
        store.setState({ recentComponents: recents });

        if (typeof onAuthenticated === 'function') {
          onAuthenticated(user);
        }
      } else {
        store.setState({ recentComponents: [] });
      }
    };

    activeClient.auth
      .getSession()
      .then(({ data, error }) => {
        const user = data?.session?.user ?? null;
        if (error) {
          store.setState({ user: null, authLoading: false, authError: error.message });
          return;
        }
        handleUserSession(user, 'INITIAL_SESSION');
      })
      .catch(() => {
        store.setState({ user: null, authLoading: false });
      });

    const { data: listener } = activeClient.auth.onAuthStateChange((event, session) => {
      handleUserSession(session?.user ?? null, event);
    });
    unsubscribe = () => listener?.subscription?.unsubscribe?.();
  };

  if (client !== undefined) {
    startWithClient(client);
  } else if (supabase) {
    startWithClient(supabase);
  } else {
    store.setState({ authLoading: true });
    resolveSupabaseClient(undefined, fetchImpl).then(startWithClient);
  }

  return () => {
    cancelled = true;
    unsubscribe?.();
  };
}
