import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  cleanOAuthCallbackUrl,
  getUserDisplay,
  signInWithOAuth,
  signOut,
  initAuth,
  setupAuthUI
} from '../src/utils/auth.js';
import { store } from '../src/state.js';

function createMockSupabase(initialUser = null) {
  let authCallback = null;
  const unsubscribe = vi.fn();

  const client = {
    auth: {
      signInWithOAuth: vi.fn(async () => ({ data: {}, error: null })),
      signOut: vi.fn(async () => ({ error: null })),
      getSession: vi.fn(async () => ({
        data: { session: initialUser ? { user: initialUser } : null },
        error: null
      })),
      onAuthStateChange: vi.fn((cb) => {
        authCallback = cb;
        return { data: { subscription: { unsubscribe } } };
      })
    },
    from: vi.fn(() => ({
      select: () => ({
        eq: async () => ({ data: [], error: { code: 'PGRST205', message: 'table missing' } })
      })
    })),
    _emit: (event, user) => authCallback?.(event, user ? { user } : null),
    _unsubscribe: unsubscribe
  };

  return client;
}

describe('DartNova Supabase OAuth (PKCE)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    store.setState({ user: null, authLoading: false, authError: null });
  });

  it('rejects unsupported OAuth providers and handles missing client safely', async () => {
    const mock = createMockSupabase();
    expect((await signInWithOAuth('facebook', mock)).ok).toBe(false);
    expect((await signInWithOAuth('github', null)).ok).toBe(false);

    const res = await signInWithOAuth('github', mock);
    expect(res.ok).toBe(true);
    expect(mock.auth.signInWithOAuth).toHaveBeenCalledWith(
      expect.objectContaining({ provider: 'github' })
    );
  });

  it('extracts safe user metadata and blocks non-HTTPS avatar URLs', () => {
    const safe = getUserDisplay({
      email: 'dev@dartnova.dev',
      user_metadata: {
        full_name: 'Ada Lovelace',
        avatar_url: 'https://avatars.githubusercontent.com/u/1'
      }
    });
    expect(safe.name).toBe('Ada Lovelace');
    expect(safe.avatarUrl).toBe('https://avatars.githubusercontent.com/u/1');
    expect(safe.initial).toBe('A');

    const unsafe = getUserDisplay({
      email: 'test@example.com',
      user_metadata: {
        full_name: '<script>alert(1)</script>',
        avatar_url: 'javascript:alert(1)'
      }
    });
    expect(unsafe.avatarUrl).toBe('');
  });

  it('strips PKCE OAuth query params while preserving DartNova hash routes', () => {
    const replaceState = vi.fn();
    const fakeWin = {
      location: { href: 'http://localhost:3000/?code=abc123&keep=1#playground/pop-button' },
      history: { replaceState }
    };

    cleanOAuthCallbackUrl(fakeWin);
    expect(replaceState).toHaveBeenCalledWith({}, '', '/?keep=1#playground/pop-button');
  });

  it('restores session via initAuth, updates store on sign-in/sign-out, and unsubscribes cleanly', async () => {
    const user = { id: 'u-1', email: 'flutter@dartnova.dev', user_metadata: { user_name: 'flutterdev' } };
    const mock = createMockSupabase(user);

    const cleanup = initAuth(store, mock);
    await Promise.resolve();
    await Promise.resolve();

    expect(store.getState().user).toEqual(user);
    expect(store.getState().authLoading).toBe(false);

    mock._emit('SIGNED_OUT', null);
    expect(store.getState().user).toBeNull();

    cleanup();
    expect(mock._unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('renders Sign In menu, triggers OAuth provider, escapes user HTML, and signs out', async () => {
    const mock = createMockSupabase();
    const headerEl = document.createElement('div');
    const mobileEl = document.createElement('div');
    document.body.append(headerEl, mobileEl);

    const cleanup = setupAuthUI(headerEl, mobileEl, store, mock);
    try {
      // Signed out state
      const toggleBtn = headerEl.querySelector('#auth-menu-toggle');
      expect(toggleBtn.textContent).toContain('Sign in');

      // Open dropdown and trigger GitHub sign-in
      toggleBtn.click();
      const ghBtn = headerEl.querySelector('[data-oauth-provider="github"]');
      expect(ghBtn).toBeTruthy();
      ghBtn.click();
      await Promise.resolve();
      expect(mock.auth.signInWithOAuth).toHaveBeenCalledWith(
        expect.objectContaining({ provider: 'github' })
      );

      // Signed in state with untrusted display name -> must be escaped (no script tag)
      store.setState({
        user: {
          id: 'u-2',
          email: 'x@test.dev',
          user_metadata: { full_name: '<img src=x onerror=alert(1)>' }
        }
      });

      expect(headerEl.querySelector('img')).toBeNull();
      expect(headerEl.textContent).toContain('<img src=x onerror=alert(1)>');

      // Open user menu & sign out
      headerEl.querySelector('#auth-menu-toggle').click();
      headerEl.querySelector('.auth-signout-btn').click();
      await Promise.resolve();
      expect(mock.auth.signOut).toHaveBeenCalledTimes(1);
      expect((await signOut(mock)).ok).toBe(true);
    } finally {
      cleanup();
    }
  });
});
