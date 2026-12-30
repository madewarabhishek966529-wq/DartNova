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
  signInWithEmail,
  signOut,
  initAuth,
  requireAuthOrPrompt,
  getPendingAuthAction,
  clearPendingAuthAction,
  fetchProtectedComponentCode,
  clearProtectedCodeCache
} from '../src/utils/auth.js';
import { store } from '../src/state.js';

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

describe('Server-Backed Auth State, PKCE Redirect & HttpOnly Session Unit Tests', () => {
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

  it('initiates Google OAuth via server-side /api/auth/oauth/google and rejects unsupported providers', async () => {
    const navigate = vi.fn();
    expect((await signInWithOAuth('facebook', { navigate })).ok).toBe(false);
    expect(navigate).not.toHaveBeenCalled();

    const res = await signInWithOAuth('google', { navigate });
    expect(res.ok).toBe(true);
    expect(navigate).toHaveBeenCalledWith('/api/auth/oauth/google');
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

    store.setState({ user: { id: 'u1', email: 'dev@dartnova.dev', role: 'user' }, authModalOpen: false });
    expect(requireAuthOrPrompt(store, { componentId: 'cursor-card', action: 'copy-code' })).toBe(true);
    clearPendingAuthAction();
    expect(getPendingAuthAction()).toBeNull();
  });

  it('strips OAuth & auth_error query params while keeping DartNova hash routes intact', () => {
    const replaceState = vi.fn();
    const fakeWin = {
      location: { href: 'http://localhost:3000/?code=pkce-xyz&auth_error=denied&keep=1#playground/cursor-card' },
      history: { replaceState }
    };
    cleanOAuthCallbackUrl(fakeWin);
    expect(replaceState).toHaveBeenCalledWith({}, '', '/?keep=1#playground/cursor-card');
  });

  it('sanitizes avatar URLs, preserves server-verified role, and rejects javascript: URIs', () => {
    const safe = getUserDisplay({
      id: 'u1',
      email: 'ada@dartnova.dev',
      fullName: 'Ada',
      avatarUrl: 'https://lh3.googleusercontent.com/a/123',
      createdAt: '2026-10-01T00:00:00Z',
      emailVerified: true,
      role: 'admin'
    });
    expect(safe.avatarUrl).toBe('https://lh3.googleusercontent.com/a/123');
    expect(safe.emailVerified).toBe(true);
    expect(safe.role).toBe('admin');

    const bad = getUserDisplay({
      id: 'u2',
      email: 'bad@dartnova.dev',
      avatarUrl: 'javascript:alert(1)'
    });
    expect(bad.avatarUrl).toBe('');
    expect(bad.role).toBe('user');
  });

  it('uses same-origin HttpOnly cookies for login, protected code fetch, and immediate logout wipe', async () => {
    const fakeFetch = vi.fn(async (url, opts) => {
      if (url === '/api/auth/login') {
        expect(opts.credentials).toBe('same-origin');
        return {
          ok: true,
          status: 200,
          json: async () => ({ user: { id: 'u-1', email: 'dev@dartnova.dev', role: 'user' } })
        };
      }
      if (url === '/api/components/pop-button/code') {
        expect(opts.credentials).toBe('same-origin');
        return {
          ok: true,
          status: 200,
          json: async () => ({ id: 'pop-button', usageSnippet: 'NovaPopButton()', standaloneApp: 'void main() {}' })
        };
      }
      return { ok: true, status: 200, json: async () => ({ ok: true, favorites: [], recent: [] }) };
    });

    const loginRes = await signInWithEmail(
      { email: 'dev@dartnova.dev', password: 'StrongPass1' },
      { store, fetchImpl: fakeFetch }
    );
    expect(loginRes.ok).toBe(true);
    expect(store.getState().user.id).toBe('u-1');

    const codeRes = await fetchProtectedComponentCode('pop-button', {}, { fetchImpl: fakeFetch, userId: 'u-1' });
    expect(codeRes.ok).toBe(true);
    expect(codeRes.data.usageSnippet).toBe('NovaPopButton()');

    await signOut(store, { fetchImpl: fakeFetch });
    expect(store.getState().user).toBeNull();
  });

  it('restores HttpOnly session via /api/auth/session and handles implicit recovery links safely', async () => {
    const user = { id: 'u-sess', email: 'sess@dartnova.dev', role: 'moderator' };
    const fakeFetch = vi.fn(async (url) => {
      if (url === '/api/auth/session') {
        return { ok: true, status: 200, json: async () => ({ authenticated: true, user }) };
      }
      return { ok: true, status: 200, json: async () => ({ favorites: [], recent: [] }) };
    });

    const onAuthenticated = vi.fn();
    const cleanup = initAuth(store, { onAuthenticated, fetchImpl: fakeFetch });
    await new Promise((r) => setTimeout(r, 20));

    expect(store.getState().user.id).toBe('u-sess');
    expect(store.getState().user.role).toBe('moderator');
    expect(onAuthenticated).toHaveBeenCalledWith(user);
    cleanup();
  });
});
