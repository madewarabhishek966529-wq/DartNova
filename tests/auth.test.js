import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  validateFullName,
  validateEmail,
  validatePassword,
  validateLoginInput,
  validateRegistrationInput,
  validateResetPasswordInput
} from '../src/utils/auth-validation.js';
import {
  cleanOAuthCallbackUrl,
  getUserDisplay,
  signInWithOAuth,
  signOut,
  initAuth,
  requireAuthOrPrompt,
  getPendingAuthAction,
  clearPendingAuthAction,
  fetchProtectedComponentCode,
  clearProtectedCodeCache
} from '../src/utils/auth.js';
import { store } from '../src/state.js';

function createMockSupabase(initialUser = null, token = 'valid-token-123') {
  let authCallback = null;
  const unsubscribe = vi.fn();

  return {
    auth: {
      signInWithOAuth: vi.fn(async () => ({ data: {}, error: null })),
      signOut: vi.fn(async () => ({ error: null })),
      setSession: vi.fn(async () => ({ data: {}, error: null })),
      updateUser: vi.fn(async () => ({ data: {}, error: null })),
      refreshSession: vi.fn(async () => ({
        data: { session: { access_token: 'refreshed-token-456', user: initialUser } },
        error: null
      })),
      getSession: vi.fn(async () => ({
        data: { session: initialUser ? { access_token: token, user: initialUser } : null },
        error: null
      })),
      onAuthStateChange: vi.fn((cb) => {
        authCallback = cb;
        return { data: { subscription: { unsubscribe } } };
      })
    },
    from: vi.fn(() => ({
      select: () => ({
        eq: () => ({
          order: () => ({ limit: async () => ({ data: [], error: { code: 'PGRST205' } }) }),
          then: (res) => res({ data: [], error: { code: 'PGRST205' } })
        })
      }),
      upsert: async () => ({ error: { code: 'PGRST205' } })
    })),
    _emit: (event, user) => authCallback?.(event, user ? { access_token: token, user } : null),
    _unsubscribe: unsubscribe
  };
}

describe('Auth Validation Unit Tests', () => {
  it('validates full name, email, and strong passwords', () => {
    expect(validateFullName('').valid).toBe(false);
    expect(validateFullName('A').valid).toBe(false);
    expect(validateFullName('Ada Lovelace').valid).toBe(true);

    expect(validateEmail('not-an-email').valid).toBe(false);
    expect(validateEmail('dev@dartnova.dev').valid).toBe(true);

    expect(validatePassword('short1A').valid).toBe(false);
    expect(validatePassword('alllowercase1').valid).toBe(false);
    expect(validatePassword('NoDigitsHere').valid).toBe(false);
    expect(validatePassword('StrongPass1').valid).toBe(true);
  });

  it('validates login, registration, and password reset payloads', () => {
    expect(validateLoginInput({ email: 'bad', password: '' }).valid).toBe(false);
    expect(validateLoginInput({ email: 'user@dartnova.dev', password: 'secret' }).valid).toBe(true);

    const badReg = validateRegistrationInput({
      fullName: 'Ada Lovelace',
      email: 'ada@dartnova.dev',
      password: 'StrongPass1',
      confirmPassword: 'DifferentPass1',
      acceptTerms: false
    });
    expect(badReg.valid).toBe(false);
    expect(badReg.errors.confirmPassword).toBeTruthy();
    expect(badReg.errors.acceptTerms).toBeTruthy();

    const okReg = validateRegistrationInput({
      fullName: 'Ada Lovelace',
      email: 'ada@dartnova.dev',
      password: 'StrongPass1',
      confirmPassword: 'StrongPass1',
      acceptTerms: true
    });
    expect(okReg.valid).toBe(true);

    expect(validateResetPasswordInput({ password: 'StrongPass1', confirmPassword: 'StrongPass1' }).valid).toBe(true);
    expect(validateResetPasswordInput({ password: 'weak', confirmPassword: 'weak' }).valid).toBe(false);
  });
});

describe('Auth State, PKCE Redirect & Session Renewal Unit Tests', () => {
  beforeEach(() => {
    sessionStorage.clear();
    clearProtectedCodeCache();
    store.setState({
      currentView: 'landing',
      user: null,
      authLoading: false,
      authError: null,
      authSuccess: null,
      authModalOpen: false,
      authModalMode: 'login',
      authModalNotice: ''
    });
  });

  it('supports Google OAuth and rejects unsupported providers', async () => {
    const mock = createMockSupabase();
    expect((await signInWithOAuth('facebook', mock)).ok).toBe(false);
    expect((await signInWithOAuth('google', null)).ok).toBe(false);

    const res = await signInWithOAuth('google', mock);
    expect(res.ok).toBe(true);
    expect(mock.auth.signInWithOAuth).toHaveBeenCalledWith(
      expect.objectContaining({ provider: 'google' })
    );
  });

  it('gates protected actions, preserves componentId + intended action, and allows authenticated users', () => {
    const allowedGuest = requireAuthOrPrompt(store, {
      componentId: 'cursor-card',
      action: 'copy-code',
      codeTab: 'full'
    });
    expect(allowedGuest).toBe(false);
    expect(store.getState().authModalOpen).toBe(true);
    expect(store.getState().authModalNotice).toBe('Sign in to unlock the code and start building.');

    const pending = getPendingAuthAction();
    expect(pending.componentId).toBe('cursor-card');
    expect(pending.action).toBe('copy-code');
    expect(pending.codeTab).toBe('full');

    store.setState({ user: { id: 'u1', email: 'dev@dartnova.dev' }, authModalOpen: false });
    expect(requireAuthOrPrompt(store, { componentId: 'cursor-card', action: 'copy-code' })).toBe(true);
    clearPendingAuthAction();
    expect(getPendingAuthAction()).toBeNull();
  });

  it('strips OAuth PKCE query params while keeping DartNova hash routes intact', () => {
    const replaceState = vi.fn();
    const fakeWin = {
      location: { href: 'http://localhost:3000/?code=pkce-xyz&keep=1#playground/cursor-card' },
      history: { replaceState }
    };
    cleanOAuthCallbackUrl(fakeWin);
    expect(replaceState).toHaveBeenCalledWith({}, '', '/?keep=1#playground/cursor-card');
  });

  it('sanitizes avatar URLs and rejects javascript: URIs', () => {
    const safe = getUserDisplay({
      id: 'u1',
      email: 'ada@dartnova.dev',
      created_at: '2026-10-01T00:00:00Z',
      email_confirmed_at: '2026-10-01T00:05:00Z',
      user_metadata: { full_name: 'Ada', avatar_url: 'https://lh3.googleusercontent.com/a/123' }
    });
    expect(safe.avatarUrl).toBe('https://lh3.googleusercontent.com/a/123');
    expect(safe.emailVerified).toBe(true);

    const bad = getUserDisplay({
      id: 'u2',
      email: 'bad@dartnova.dev',
      user_metadata: { avatar_url: 'javascript:alert(1)' }
    });
    expect(bad.avatarUrl).toBe('');
  });

  it('automatically refreshes expired session token once on HTTP 401 when fetching protected code', async () => {
    const user = { id: 'u-renew', email: 'dev@dartnova.dev' };
    const mock = createMockSupabase(user, 'expired-token');
    let calls = 0;
    const fakeFetch = vi.fn(async (_url, opts) => {
      calls++;
      if (opts.headers.Authorization === 'Bearer expired-token') {
        return { ok: false, status: 401, json: async () => ({ code: 'INVALID_SESSION', error: 'Expired' }) };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ id: 'pop-button', usageSnippet: 'NovaPopButton()', standaloneApp: 'void main() {}' })
      };
    });

    const result = await fetchProtectedComponentCode('pop-button', {}, { client: mock, fetchImpl: fakeFetch });
    expect(calls).toBe(2);
    expect(mock.auth.refreshSession).toHaveBeenCalledTimes(1);
    expect(result.ok).toBe(true);
    expect(result.data.usageSnippet).toBe('NovaPopButton()');

    // Logout must wipe in-memory cache immediately
    await signOut(store, mock);
    expect(store.getState().user).toBeNull();
  });

  it('opens reset-password modal automatically on PASSWORD_RECOVERY event', async () => {
    const user = { id: 'u-rec', email: 'reset@dartnova.dev' };
    const mock = createMockSupabase(null);
    const cleanup = initAuth(store, { client: mock });
    await Promise.resolve();

    mock._emit('PASSWORD_RECOVERY', user);
    expect(store.getState().authModalOpen).toBe(true);
    expect(store.getState().authModalMode).toBe('reset-password');
    cleanup();
  });
});
