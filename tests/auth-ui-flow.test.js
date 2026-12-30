import { describe, it, expect, beforeEach, vi } from 'vitest';
import { store } from '../src/state.js';
import { renderLandingView } from '../src/views/landing.js';
import { setupCodePanel } from '../src/playground/code-panel.js';
import { setupAuthModal, setupNavbarAuthUI } from '../src/views/auth-modal.js';
import { setupProfileView } from '../src/views/profile.js';
import { getPendingAuthAction, clearPendingAuthAction, clearProtectedCodeCache } from '../src/utils/auth.js';

describe('Progressive Auth UI, Protected Code Gate & Profile Dashboard Integration', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    sessionStorage.clear();
    localStorage.clear();
    clearProtectedCodeCache();
    store.setState({
      currentView: 'landing',
      selectedComponentId: 'pop-button',
      playgroundMode: 'inspector',
      codeTab: 'usage',
      componentProps: {},
      favorites: ['pop-button'],
      recentComponents: [],
      user: null,
      authLoading: false,
      authError: null,
      authSuccess: null,
      authModalOpen: false,
      authModalMode: 'login',
      authModalNotice: ''
    });
  });

  it('allows guest homepage browsing with zero forced login popup, and prompts auth on Get Code', () => {
    const landingEl = document.createElement('div');
    document.body.appendChild(landingEl);
    renderLandingView(landingEl, store);

    // No forced login popup on homepage load
    expect(store.getState().authModalOpen).toBe(false);
    expect(landingEl.querySelectorAll('.featured-card').length).toBeGreaterThan(0);

    // Clicking Get Code on a featured card opens auth modal & preserves componentId
    const getCodeBtn = landingEl.querySelector('.featured-view-code-btn');
    const targetId = getCodeBtn.getAttribute('data-id');
    getCodeBtn.click();

    expect(store.getState().authModalOpen).toBe(true);
    expect(store.getState().authModalNotice).toBe('Sign in to unlock the code and start building.');
    expect(getPendingAuthAction().componentId).toBe(targetId);
    expect(getPendingAuthAction().action).toBe('view-code');
  });

  it('locks Flutter source code for guests while keeping Parameters & API public, then unlocks on login and re-locks on logout', async () => {
    const codePanelEl = document.createElement('aside');
    document.body.appendChild(codePanelEl);

    const mockClient = {
      auth: {
        getSession: vi.fn(async () => ({
          data: { session: store.getState().user ? { access_token: 'tok-1', user: store.getState().user } : null }
        }))
      },
      from: vi.fn(() => ({ upsert: async () => ({ error: { code: 'PGRST205' } }) }))
    };
    const mockFetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        id: 'pop-button',
        usageSnippet: "NovaPopButton(text: 'Explore Motion')",
        standaloneApp: 'void main() { runApp(const PopButtonPreviewApp()); }',
        rawFullCode: 'class NovaPopButton extends StatefulWidget {}'
      })
    }));

    const panel = setupCodePanel(codePanelEl, store, { client: mockClient, fetchImpl: mockFetch });
    try {
      // Guest sees locked gate and NO Dart code
      expect(codePanelEl.querySelector('[data-locked="true"]')).toBeTruthy();
      expect(codePanelEl.textContent).toContain('Sign in to unlock the code and start building.');
      expect(codePanelEl.textContent).not.toContain('NovaPopButton');

      // Clicking Copy Code as guest opens auth modal and saves copy-code intent
      codePanelEl.querySelector('#code-copy-btn').click();
      expect(store.getState().authModalOpen).toBe(true);
      expect(getPendingAuthAction().action).toBe('copy-code');

      // Parameters & API tab remains publicly accessible
      store.setState({ codeTab: 'params', authModalOpen: false });
      expect(codePanelEl.querySelector('.ide-params-table')).toBeTruthy();

      // After login, source code is fetched from backend API with Bearer token and unlocked
      store.setState({
        codeTab: 'usage',
        user: { id: 'user-1', email: 'dev@dartnova.dev', user_metadata: { full_name: 'Dev User' } }
      });
      await new Promise(r => setTimeout(r, 20));
      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(codePanelEl.querySelector('[data-locked="true"]')).toBeNull();
      expect(codePanelEl.textContent).toContain('NovaPopButton');

      // Logout immediately re-locks protected code
      store.setState({ user: null });
      expect(codePanelEl.querySelector('[data-locked="true"]')).toBeTruthy();
      expect(codePanelEl.textContent).not.toContain('NovaPopButton');
    } finally {
      panel.destroy();
    }
  });

  it('supports login/register/forgot modal switching, password visibility toggle, and guest vs authenticated navbar', () => {
    const headerMount = document.createElement('div');
    const mobileMount = document.createElement('div');
    document.body.append(headerMount, mobileMount);

    const mockClient = { auth: { signOut: vi.fn(async () => ({ error: null })) } };
    const cleanModal = setupAuthModal(store, { client: mockClient });
    const cleanNav = setupNavbarAuthUI(headerMount, mobileMount, store, { client: mockClient });

    try {
      // Guest navbar shows Sign In & Get Started
      expect(headerMount.querySelector('#nav-signin-btn')).toBeTruthy();
      expect(headerMount.querySelector('#nav-getstarted-btn')).toBeTruthy();

      // Open Login modal
      headerMount.querySelector('#nav-signin-btn').click();
      const modal = document.querySelector('#dartnova-auth-modal');
      expect(modal.classList.contains('open')).toBe(true);
      expect(modal.textContent).toContain('Welcome back');

      // Password visibility toggle works
      const passInput = modal.querySelector('#auth-login-password');
      const eyeBtn = modal.querySelector('[data-toggle-pass="auth-login-password"]');
      expect(passInput.type).toBe('password');
      eyeBtn.click();
      expect(passInput.type).toBe('text');

      // Switch to Register & Forgot Password views
      modal.querySelector('[data-auth-switch="register"]').click();
      expect(modal.querySelector('#auth-reg-name')).toBeTruthy();
      expect(modal.querySelector('#auth-reg-confirm')).toBeTruthy();

      // Switch to authenticated navbar & Profile Dashboard
      store.setState({
        authModalOpen: false,
        currentView: 'profile',
        user: {
          id: 'u-prof',
          email: 'ada@dartnova.dev',
          created_at: '2026-10-01T00:00:00Z',
          email_confirmed_at: '2026-10-01T01:00:00Z',
          user_metadata: { full_name: 'Ada Lovelace' }
        },
        recentComponents: [{ id: 'cursor-card', accessedAt: '2026-12-30T10:00:00Z' }]
      });

      expect(headerMount.querySelector('#nav-signin-btn')).toBeNull();
      expect(headerMount.querySelector('#auth-menu-toggle').textContent).toContain('Ada Lovelace');

      const profileEl = document.createElement('div');
      document.body.appendChild(profileEl);
      const cleanProfile = setupProfileView(profileEl, store, { client: mockClient });
      expect(profileEl.textContent).toContain('Ada Lovelace');
      expect(profileEl.textContent).toContain('ada@dartnova.dev');
      expect(profileEl.textContent).toContain('Pop Button');
      expect(profileEl.textContent).toContain('3D Cursor Tilt Card');
      cleanProfile();
    } finally {
      cleanModal();
      cleanNav();
      clearPendingAuthAction();
    }
  });
});
