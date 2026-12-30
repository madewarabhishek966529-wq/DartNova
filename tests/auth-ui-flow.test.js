import { describe, it, expect, beforeEach, vi } from 'vitest';
import { store } from '../src/state.js';
import { renderLandingView } from '../src/views/landing.js';
import { setupCodePanel } from '../src/playground/code-panel.js';
import { setupAuthModal, setupNavbarAuthUI } from '../src/views/auth-modal.js';
import { setupProfileView } from '../src/views/profile.js';
import { setupRouter } from '../src/router.js';
import {
  getPendingAuthAction,
  clearPendingAuthAction,
  clearProtectedCodeCache,
  initAuth
} from '../src/utils/auth.js';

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

    expect(store.getState().authModalOpen).toBe(false);
    expect(landingEl.querySelectorAll('.featured-card').length).toBeGreaterThan(0);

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

    const mockFetch = vi.fn(async (url) => {
      if (url.includes('/api/components/')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            id: 'pop-button',
            usageSnippet: "NovaPopButton(text: 'Explore Motion')",
            standaloneApp: 'void main() { runApp(const PopButtonPreviewApp()); }',
            rawFullCode: 'class NovaPopButton extends StatefulWidget {}'
          })
        };
      }
      return { ok: true, status: 200, json: async () => ({ ok: true }) };
    });

    const panel = setupCodePanel(codePanelEl, store, { fetchImpl: mockFetch });
    try {
      expect(codePanelEl.querySelector('[data-locked="true"]')).toBeTruthy();
      expect(codePanelEl.textContent).toContain('Sign in to unlock the code and start building.');
      expect(codePanelEl.textContent).not.toContain('NovaPopButton');

      codePanelEl.querySelector('#code-copy-btn').click();
      expect(store.getState().authModalOpen).toBe(true);
      expect(getPendingAuthAction().action).toBe('copy-code');

      store.setState({ codeTab: 'params', authModalOpen: false });
      expect(codePanelEl.querySelector('.ide-params-table')).toBeTruthy();

      store.setState({
        codeTab: 'usage',
        user: { id: 'user-1', email: 'dev@dartnova.dev', fullName: 'Dev User', role: 'user' }
      });
      await new Promise((r) => setTimeout(r, 20));
      expect(mockFetch).toHaveBeenCalledWith(
        '/api/components/pop-button/code',
        expect.objectContaining({ credentials: 'same-origin' })
      );
      expect(codePanelEl.querySelector('[data-locked="true"]')).toBeNull();
      expect(codePanelEl.textContent).toContain('NovaPopButton');

      store.setState({ user: null });
      expect(codePanelEl.querySelector('[data-locked="true"]')).toBeTruthy();
      expect(codePanelEl.textContent).not.toContain('NovaPopButton');
    } finally {
      panel.destroy();
    }
  });

  it('supports modal views, role badges, admin panel visibility, and API key UI in Profile Dashboard', async () => {
    const headerMount = document.createElement('div');
    const mobileMount = document.createElement('div');
    document.body.append(headerMount, mobileMount);

    const mockFetch = vi.fn(async (url) => {
      if (url === '/api/keys') {
        return { ok: true, status: 200, json: async () => ({ keys: [] }) };
      }
      if (url === '/api/admin/overview') {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            security: {
              passwordHashAlgorithm: 'argon2id',
              frontendApiKeysExposed: false,
              protectedComponents: 468,
              apiKeys: { activeKeys: 2 }
            }
          })
        };
      }
      return { ok: true, status: 200, json: async () => ({ ok: true }) };
    });

    const cleanModal = setupAuthModal(store, { fetchImpl: mockFetch });
    const cleanNav = setupNavbarAuthUI(headerMount, mobileMount, store, { fetchImpl: mockFetch });

    try {
      expect(headerMount.querySelector('#nav-signin-btn')).toBeTruthy();
      expect(headerMount.querySelector('#nav-getstarted-btn')).toBeTruthy();

      headerMount.querySelector('#nav-signin-btn').click();
      const modal = document.querySelector('#dartnova-auth-modal');
      expect(modal.classList.contains('open')).toBe(true);

      const passInput = modal.querySelector('#auth-login-password');
      const eyeBtn = modal.querySelector('[data-toggle-pass="auth-login-password"]');
      expect(passInput.type).toBe('password');
      eyeBtn.click();
      expect(passInput.type).toBe('text');

      modal.querySelector('[data-auth-switch="register"]').click();
      expect(modal.querySelector('#auth-reg-name')).toBeTruthy();

      // Regular user sees USER badge and NO admin panel
      store.setState({
        authModalOpen: false,
        currentView: 'profile',
        user: {
          id: 'u-prof',
          email: 'ada@dartnova.dev',
          fullName: 'Ada Lovelace',
          createdAt: '2026-10-01T00:00:00Z',
          emailVerified: true,
          role: 'user'
        },
        recentComponents: [{ id: 'cursor-card', accessedAt: '2026-12-30T10:00:00Z' }]
      });

      const profileEl = document.createElement('div');
      document.body.appendChild(profileEl);
      const cleanProfile = setupProfileView(profileEl, store, { fetchImpl: mockFetch });
      await new Promise((r) => setTimeout(r, 20));

      expect(profileEl.textContent).toContain('Ada Lovelace');
      expect(profileEl.textContent).toContain('Pop Button');
      expect(profileEl.textContent).toContain('Cursor Card');
      expect(profileEl.querySelector('[data-user-role="user"]')).toBeTruthy();
      expect(profileEl.querySelector('#profile-admin-panel')).toBeNull();

      // Server-verified admin sees ADMIN badge and Admin Security Overview
      store.setState({
        user: {
          id: 'u-admin',
          email: 'admin@dartnova.dev',
          fullName: 'Admin User',
          createdAt: '2026-10-01T00:00:00Z',
          emailVerified: true,
          role: 'admin'
        }
      });
      await new Promise((r) => setTimeout(r, 20));
      expect(profileEl.querySelector('#profile-admin-panel')).toBeTruthy();
      expect(profileEl.textContent).toContain('argon2id');

      cleanProfile();
    } finally {
      cleanModal();
      cleanNav();
      clearPendingAuthAction();
    }
  });

  it('redirects directly back to the originally selected component after login and gates direct #profile access', async () => {
    const landingEl = document.createElement('div');
    const codePanelEl = document.createElement('aside');
    document.body.append(landingEl, codePanelEl);

    renderLandingView(landingEl, store);

    window.history.replaceState(null, '', '#profile');
    const router = setupRouter(store);
    expect(store.getState().currentView).toBe('profile');
    expect(store.getState().authModalOpen).toBe(true);
    expect(getPendingAuthAction()?.action).toBe('profile');

    clearPendingAuthAction();
    window.history.replaceState(null, '', '#landing');
    store.setState({ authModalOpen: false, currentView: 'landing' });
    const cursorBtn = landingEl.querySelector('.featured-view-code-btn[data-id="cursor-card"]');
    expect(cursorBtn).toBeTruthy();
    cursorBtn.click();
    expect(getPendingAuthAction()?.componentId).toBe('cursor-card');

    const fakeUser = { id: 'u-redirect', email: 'builder@dartnova.dev', fullName: 'Builder', role: 'user' };
    const mockFetch = vi.fn(async (url) => {
      if (url === '/api/auth/session') {
        return { ok: true, status: 200, json: async () => ({ authenticated: true, user: fakeUser }) };
      }
      if (url.includes('/api/components/cursor-card/code')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            id: 'cursor-card',
            usageSnippet: "Cursor3DCard(title: 'Holo Card')",
            standaloneApp: 'void main() {}',
            rawFullCode: 'class Cursor3DCard extends StatefulWidget {}'
          })
        };
      }
      return { ok: true, status: 200, json: async () => ({ favorites: [], recent: [], ok: true }) };
    });

    const panel = setupCodePanel(codePanelEl, store, { fetchImpl: mockFetch });
    let redirectedTo = null;
    let cleanupAuth = null;
    try {
      cleanupAuth = initAuth(store, {
        fetchImpl: mockFetch,
        onAuthenticated: () => {
          const pending = getPendingAuthAction();
          clearPendingAuthAction();
          redirectedTo = pending?.componentId || null;
          if (pending?.componentId) {
            store.setState({
              currentView: 'playground',
              selectedComponentId: pending.componentId,
              codeViewerOpen: true,
              codeTab: 'usage'
            });
            window.history.replaceState(null, '', `#playground/${pending.componentId}`);
          }
        }
      });

      await new Promise((r) => setTimeout(r, 35));

      expect(redirectedTo).toBe('cursor-card');
      expect(store.getState().currentView).toBe('playground');
      expect(store.getState().selectedComponentId).toBe('cursor-card');
      expect(window.location.hash).toBe('#playground/cursor-card');
      expect(codePanelEl.textContent).toContain('Cursor3DCard');
      expect(getPendingAuthAction()).toBeNull();
    } finally {
      cleanupAuth?.();
      panel.destroy();
      router.destroy();
      window.history.replaceState(null, '', '#');
      clearPendingAuthAction();
    }
  });
});
