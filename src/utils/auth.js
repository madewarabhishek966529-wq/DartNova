/**
 * DartNova Supabase OAuth (PKCE) & Auth UI Module
 * Client-side PKCE flow safe for static Vite hosting & hash routing
 */

import { createClient } from '@supabase/supabase-js';
import { escapeHtml } from './security.js';
import { sound } from './audio.js';
import { syncFavoritesWithSupabase } from './favorites.js';

export const ALLOWED_PROVIDERS = ['github', 'google'];

const SUPABASE_URL = import.meta.env?.VITE_SUPABASE_URL || '';
const SUPABASE_KEY =
  import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env?.VITE_SUPABASE_ANON_KEY ||
  '';

export const supabase =
  SUPABASE_URL && SUPABASE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: {
          flowType: 'pkce',
          detectSessionInUrl: true,
          persistSession: true,
          autoRefreshToken: true
        }
      })
    : null;

export function isAuthConfigured(client = supabase) {
  return Boolean(client);
}

/**
 * Remove OAuth PKCE query params (?code=, ?error=, ?error_description=)
 * after session handling while preserving DartNova's hash route (#playground/...).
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
  } catch (_) {
    // Ignore restricted history environments
  }
}

/**
 * Safely extract display metadata from a Supabase user object.
 */
export function getUserDisplay(user) {
  if (!user) return { name: '', email: '', avatarUrl: '', initial: '?' };
  const meta = user.user_metadata || {};
  const email = typeof user.email === 'string' ? user.email : '';
  const name =
    (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
    (typeof meta.user_name === 'string' && meta.user_name.trim()) ||
    (typeof meta.name === 'string' && meta.name.trim()) ||
    (email ? email.split('@')[0] : 'Developer');
  const rawAvatar = typeof meta.avatar_url === 'string' ? meta.avatar_url.trim() : '';
  const avatarUrl = /^https:\/\//i.test(rawAvatar) ? rawAvatar : '';
  const initial = (name[0] || 'D').toUpperCase();
  return { name, email, avatarUrl, initial };
}

export async function signInWithOAuth(provider, client = supabase) {
  if (!ALLOWED_PROVIDERS.includes(provider)) {
    return { ok: false, error: 'Unsupported OAuth provider.' };
  }
  if (!client) {
    return { ok: false, error: 'Supabase authentication is not configured.' };
  }
  try {
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const { error } = await client.auth.signInWithOAuth({
      provider,
      options: { redirectTo }
    });
    if (error) {
      return { ok: false, error: error.message || 'Sign-in failed.' };
    }
    return { ok: true, error: null };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to start sign-in.' };
  }
}

export async function signOut(client = supabase) {
  if (!client) return { ok: true, error: null };
  try {
    const { error } = await client.auth.signOut();
    if (error) return { ok: false, error: error.message || 'Sign-out failed.' };
    return { ok: true, error: null };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to sign out.' };
  }
}

/**
 * Initialize Supabase PKCE session restoration & auth state listener.
 */
export function initAuth(store, client = supabase) {
  if (!client) {
    store.setState({ user: null, authLoading: false, authError: null });
    return () => {};
  }

  store.setState({ authLoading: true });

  // Surface any OAuth redirect error cleanly
  try {
    const params = new URLSearchParams(window.location.search);
    const errDesc = params.get('error_description') || params.get('error');
    if (errDesc) {
      store.setState({ authError: errDesc });
      cleanOAuthCallbackUrl(window);
    }
  } catch (_) {}

  client.auth
    .getSession()
    .then(({ data, error }) => {
      const user = data?.session?.user ?? null;
      store.setState({
        user,
        authLoading: false,
        authError: error ? error.message : store.getState().authError
      });
      cleanOAuthCallbackUrl(window);
      syncFavoritesWithSupabase(user, client);
    })
    .catch((err) => {
      console.warn('Auth session check failed:', err);
      store.setState({ user: null, authLoading: false });
    });

  const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
    const user = session?.user ?? null;
    store.setState({ user, authLoading: false, authError: null });
    cleanOAuthCallbackUrl(window);
    syncFavoritesWithSupabase(user, client);
  });

  return () => {
    listener?.subscription?.unsubscribe?.();
  };
}

const GITHUB_ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>`;
const GOOGLE_ICON = `<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.26-.96 2.33-2.04 3.04l3.3 2.56c1.92-1.77 3.04-4.38 3.04-7.48 0-.72-.06-1.42-.18-2.08H12z"/><path fill="#4285F4" d="M23.8 12.22c0-.72-.06-1.42-.18-2.08H12v3.9h5.5c-.24 1.26-.96 2.33-2.04 3.04l3.3 2.56c1.92-1.77 3.04-4.38 3.04-7.42z"/><path fill="#FBBC05" d="M5.28 14.28a7.18 7.18 0 0 1 0-4.56L1.98 7.16a11.98 11.98 0 0 0 0 9.68l3.3-2.56z"/><path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.9l-3.3-2.56c-.92.62-2.1.98-4.65.98-3.04 0-5.62-2.05-6.54-4.82l-3.3 2.56C4.14 21.3 7.79 24 12 24z"/><path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0 7.79 0 4.14 2.7 1.98 6.84l3.3 2.56C6.2 6.63 8.96 4.76 12 4.76z"/></svg>`;

/**
 * Render responsive Sign In / User Account controls in header & mobile drawer.
 */
export function setupAuthUI(headerMount, mobileMount, store, client = supabase) {
  if (!isAuthConfigured(client)) {
    if (headerMount) headerMount.innerHTML = '';
    if (mobileMount) mobileMount.innerHTML = '';
    return () => {};
  }

  let menuOpen = false;

  const handleProviderClick = async (provider) => {
    sound.playClick();
    store.setState({ authError: null });
    const res = await signInWithOAuth(provider, client);
    if (!res.ok) {
      store.setState({ authError: res.error });
    }
  };

  const handleSignOutClick = async () => {
    sound.playClick();
    menuOpen = false;
    const res = await signOut(client);
    if (!res.ok) {
      store.setState({ authError: res.error });
    }
  };

  const render = () => {
    const { user, authLoading, authError } = store.getState();

    if (headerMount) {
      if (authLoading) {
        headerMount.innerHTML = `<span class="auth-loading-pill" aria-label="Checking session">...</span>`;
      } else if (user) {
        const info = getUserDisplay(user);
        headerMount.innerHTML = `
          <div class="auth-menu-wrap">
            <button type="button" class="auth-user-btn" id="auth-menu-toggle" aria-expanded="${menuOpen}" aria-haspopup="menu" aria-label="Account menu">
              ${info.avatarUrl
                ? `<img class="auth-avatar" src="${escapeHtml(info.avatarUrl)}" alt="${escapeHtml(info.name)}" width="24" height="24" referrerpolicy="no-referrer" />`
                : `<span class="auth-avatar auth-avatar-initial">${escapeHtml(info.initial)}</span>`}
              <span class="auth-user-name">${escapeHtml(info.name)}</span>
            </button>
            ${menuOpen ? `
              <div class="auth-dropdown" role="menu">
                <div class="auth-dropdown-header">
                  <div class="auth-dropdown-name">${escapeHtml(info.name)}</div>
                  ${info.email ? `<div class="auth-dropdown-email">${escapeHtml(info.email)}</div>` : ''}
                </div>
                <button type="button" class="auth-dropdown-action auth-signout-btn" role="menuitem">Sign out</button>
              </div>
            ` : ''}
          </div>
        `;
      } else {
        headerMount.innerHTML = `
          <div class="auth-menu-wrap">
            <button type="button" class="btn btn-secondary auth-signin-btn" id="auth-menu-toggle" aria-expanded="${menuOpen}" aria-haspopup="menu">
              <span>Sign in</span>
            </button>
            ${menuOpen ? `
              <div class="auth-dropdown" role="menu" aria-label="Sign in options">
                <div class="auth-dropdown-title">Sign in to DartNova</div>
                <button type="button" class="auth-provider-btn" data-oauth-provider="github" role="menuitem">
                  ${GITHUB_ICON}<span>Continue with GitHub</span>
                </button>
                <button type="button" class="auth-provider-btn" data-oauth-provider="google" role="menuitem">
                  ${GOOGLE_ICON}<span>Continue with Google</span>
                </button>
                ${authError ? `<div class="auth-error" role="alert">${escapeHtml(authError)}</div>` : ''}
              </div>
            ` : ''}
          </div>
        `;
      }

      const toggleBtn = headerMount.querySelector('#auth-menu-toggle');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          sound.playClick();
          menuOpen = !menuOpen;
          render();
        });
      }

      headerMount.querySelectorAll('[data-oauth-provider]').forEach((btn) => {
        btn.addEventListener('click', () => handleProviderClick(btn.getAttribute('data-oauth-provider')));
      });

      const signOutBtn = headerMount.querySelector('.auth-signout-btn');
      if (signOutBtn) {
        signOutBtn.addEventListener('click', handleSignOutClick);
      }
    }

    if (mobileMount) {
      if (user) {
        const info = getUserDisplay(user);
        mobileMount.innerHTML = `
          <div class="mobile-auth-signed-in">
            <div class="mobile-auth-user">
              <span class="auth-avatar auth-avatar-initial">${escapeHtml(info.initial)}</span>
              <div>
                <div class="auth-dropdown-name">${escapeHtml(info.name)}</div>
                ${info.email ? `<div class="auth-dropdown-email">${escapeHtml(info.email)}</div>` : ''}
              </div>
            </div>
            <button type="button" class="btn btn-secondary mobile-auth-signout" style="width:100%;">Sign out</button>
          </div>
        `;
        mobileMount.querySelector('.mobile-auth-signout')?.addEventListener('click', handleSignOutClick);
      } else {
        mobileMount.innerHTML = `
          <div class="mobile-auth-buttons">
            <button type="button" class="auth-provider-btn" data-oauth-provider="github">${GITHUB_ICON}<span>Continue with GitHub</span></button>
            <button type="button" class="auth-provider-btn" data-oauth-provider="google">${GOOGLE_ICON}<span>Continue with Google</span></button>
            ${authError ? `<div class="auth-error" role="alert">${escapeHtml(authError)}</div>` : ''}
          </div>
        `;
        mobileMount.querySelectorAll('[data-oauth-provider]').forEach((btn) => {
          btn.addEventListener('click', () => handleProviderClick(btn.getAttribute('data-oauth-provider')));
        });
      }
    }
  };

  const handleOutsideClick = (e) => {
    if (menuOpen && headerMount && !headerMount.contains(e.target)) {
      menuOpen = false;
      render();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape' && menuOpen) {
      menuOpen = false;
      render();
    }
  };

  document.addEventListener('click', handleOutsideClick);
  window.addEventListener('keydown', handleKeyDown);

  render();

  const unsubscribe = store.subscribe((state, prev) => {
    if (
      state.user !== prev?.user ||
      state.authLoading !== prev?.authLoading ||
      state.authError !== prev?.authError
    ) {
      if (state.user !== prev?.user) {
        menuOpen = false;
      }
      render();
    }
  });

  return () => {
    document.removeEventListener('click', handleOutsideClick);
    window.removeEventListener('keydown', handleKeyDown);
    unsubscribe();
  };
}
