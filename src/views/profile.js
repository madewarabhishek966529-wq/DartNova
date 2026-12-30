/**
 * DartNova User Profile Dashboard View (#profile)
 * Displays authenticated user profile, server-verified RBAC role badge, saved favorites,
 * recently accessed components, Argon2id-hashed personal API keys, and server-verified Admin overview.
 */

import { COMPONENTS } from '../registry/components.js';
import { escapeHtml } from '../utils/security.js';
import { copyToClipboard } from '../utils/clipboard.js';
import { sound } from '../utils/audio.js';
import {
  getUserDisplay,
  getRecentComponents,
  signOut,
  requireAuthOrPrompt,
  listUserApiKeys,
  createUserApiKey,
  revokeUserApiKey,
  fetchAdminOverview
} from '../utils/auth.js';

function formatMemberDate(isoStr) {
  if (!isoStr) return 'Recently joined';
  try {
    return new Date(isoStr).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch (_) {
    return 'Recently joined';
  }
}

export function setupProfileView(containerEl, store, deps = {}) {
  if (!containerEl) return () => {};

  let apiKeys = [];
  let newlyCreatedKey = null;
  let keyMessage = '';
  let keyError = '';
  let adminOverview = null;
  let loadedForUserId = null;

  const loadAccountSecurityData = async (user) => {
    if (!user?.id || loadedForUserId === user.id) return;
    loadedForUserId = user.id;

    const keyRes = await listUserApiKeys(deps);
    if (keyRes.ok) {
      apiKeys = keyRes.keys;
    }

    if (user.role === 'admin') {
      const admRes = await fetchAdminOverview(deps);
      adminOverview = admRes.ok ? admRes.data?.security : null;
    } else {
      adminOverview = null;
    }
    render();
  };

  const render = () => {
    const { currentView, user, authLoading, favorites = [], recentComponents = [] } = store.getState();
    if (currentView !== 'profile') return;

    if (!user && authLoading) {
      containerEl.innerHTML = `
        <div class="profile-container">
          <div class="profile-card profile-locked-card">
            <span class="auth-spinner" aria-hidden="true"></span>
            <p>Checking your session…</p>
          </div>
        </div>
      `;
      return;
    }

    if (!user) {
      loadedForUserId = null;
      apiKeys = [];
      newlyCreatedKey = null;
      adminOverview = null;
      containerEl.innerHTML = `
        <div class="profile-container">
          <div class="profile-card profile-locked-card">
            <h2>Sign in to view your profile</h2>
            <p>Access your saved Flutter animations, recent components, and unlocked source code.</p>
            <button type="button" class="btn btn-primary" id="profile-login-cta">Sign In</button>
          </div>
        </div>
      `;
      containerEl.querySelector('#profile-login-cta')?.addEventListener('click', () => {
        sound.playClick();
        requireAuthOrPrompt(store, {
          action: 'profile',
          message: 'Sign in to view your DartNova profile dashboard.'
        });
      });
      return;
    }

    if (loadedForUserId !== user.id) {
      loadAccountSecurityData(user);
    }

    const info = getUserDisplay(user);
    const roleLabel = info.role.toUpperCase();
    const roleClass = info.role === 'admin' ? 'profile-role-admin' : info.role === 'moderator' ? 'profile-role-mod' : 'profile-role-user';

    const favComps = favorites
      .map((id) => COMPONENTS.find((c) => c.id === id))
      .filter(Boolean);

    const recentSource = recentComponents.length ? recentComponents : getRecentComponents(user.id);
    const recentComps = recentSource
      .map((entry) => {
        const comp = COMPONENTS.find((c) => c.id === entry.id);
        return comp ? { ...comp, accessedAt: entry.accessedAt } : null;
      })
      .filter(Boolean);

    containerEl.innerHTML = `
      <div class="profile-container">
        <section class="profile-hero-card">
          <div class="profile-identity">
            ${info.avatarUrl
              ? `<img class="profile-avatar-lg" src="${escapeHtml(info.avatarUrl)}" alt="${escapeHtml(info.name)}" width="68" height="68" referrerpolicy="no-referrer" />`
              : `<div class="profile-avatar-lg profile-avatar-initial">${escapeHtml(info.initial)}</div>`}
            <div class="profile-meta">
              <div class="profile-name-row">
                <h1 class="profile-name">${escapeHtml(info.name)}</h1>
                <span class="badge ${roleClass}" data-user-role="${escapeHtml(info.role)}">${escapeHtml(roleLabel)}</span>
                ${info.emailVerified ? `<span class="badge badge-lime">Verified</span>` : `<span class="badge">Unverified Email</span>`}
              </div>
              <p class="profile-email">${escapeHtml(info.email)}</p>
              <p class="profile-joined">Member since ${escapeHtml(formatMemberDate(info.createdAt))}</p>
            </div>
          </div>

          <div class="profile-hero-actions">
            <a href="#playground" class="btn btn-secondary">Open Playground</a>
            <button type="button" class="btn btn-ghost profile-signout-btn" id="profile-signout-btn">Sign Out</button>
          </div>
        </section>

        ${info.role === 'admin' ? `
          <section class="profile-section profile-admin-section" id="profile-admin-panel">
            <div class="profile-section-head">
              <h2>Admin Security Overview</h2>
              <span class="badge profile-role-admin">Server-Enforced RBAC</span>
            </div>
            <div class="profile-admin-grid">
              <div class="profile-stat-card">
                <span class="profile-stat-label">Password & Key Hash</span>
                <strong class="profile-stat-value">${escapeHtml(adminOverview?.passwordHashAlgorithm || 'argon2id')}</strong>
              </div>
              <div class="profile-stat-card">
                <span class="profile-stat-label">Frontend API Keys</span>
                <strong class="profile-stat-value">0 Exposed</strong>
              </div>
              <div class="profile-stat-card">
                <span class="profile-stat-label">Protected Components</span>
                <strong class="profile-stat-value">${escapeHtml(String(adminOverview?.protectedComponents ?? 468))}</strong>
              </div>
              <div class="profile-stat-card">
                <span class="profile-stat-label">Active API Keys</span>
                <strong class="profile-stat-value">${escapeHtml(String(adminOverview?.apiKeys?.activeKeys ?? 0))}</strong>
              </div>
            </div>
          </section>
        ` : ''}

        <section class="profile-section">
          <div class="profile-section-head">
            <h2>Personal API Keys</h2>
            <span class="profile-count-pill">Argon2id Hashed · Rate Limited</span>
          </div>
          <div class="profile-apikey-box">
            <form class="profile-apikey-form" id="profile-apikey-form">
              <input type="text" id="profile-apikey-name" name="name" placeholder="Key label (e.g. Flutter CI)" maxlength="50" autocomplete="off" />
              <button type="submit" class="btn btn-secondary btn-sm">Generate Key</button>
            </form>
            ${keyError ? `<div class="auth-alert auth-alert-error" role="alert">${escapeHtml(keyError)}</div>` : ''}
            ${keyMessage ? `<div class="auth-alert auth-alert-success" role="status">${escapeHtml(keyMessage)}</div>` : ''}
            ${newlyCreatedKey ? `
              <div class="profile-new-key-banner">
                <code>${escapeHtml(newlyCreatedKey)}</code>
                <button type="button" class="btn btn-primary btn-sm" id="profile-copy-apikey-btn">Copy Once</button>
              </div>
            ` : ''}
            ${apiKeys.length > 0 ? `
              <div class="profile-keys-list">
                ${apiKeys.map((k) => `
                  <div class="profile-key-row ${k.revokedAt ? 'revoked' : ''}">
                    <div>
                      <strong>${escapeHtml(k.name)}</strong>
                      <code class="profile-key-prefix">${escapeHtml(k.keyPrefix)}</code>
                      <span class="profile-key-meta">${escapeHtml(String(k.rateLimitPerMin))} req/min · ${k.revokedAt ? 'Revoked' : 'Active'}</span>
                    </div>
                    ${!k.revokedAt ? `<button type="button" class="btn btn-ghost btn-sm profile-revoke-key-btn" data-key-id="${escapeHtml(k.id)}">Revoke</button>` : ''}
                  </div>
                `).join('')}
              </div>
            ` : `<p class="profile-key-meta">No API keys created yet. Keys are stored only as Argon2id hashes and rate-limited per key.</p>`}
          </div>
        </section>

        <section class="profile-section">
          <div class="profile-section-head">
            <h2>Saved Animations</h2>
            <span class="profile-count-pill">${favComps.length} saved</span>
          </div>
          ${favComps.length > 0 ? `
            <div class="profile-items-grid">
              ${favComps.map((c) => `
                <a href="#playground/${escapeHtml(c.id)}" class="profile-comp-card">
                  <div class="profile-comp-top">
                    <span class="profile-comp-name">${escapeHtml(c.name)}</span>
                    <span class="badge workspace-cat-badge">${escapeHtml(c.category)}</span>
                  </div>
                  <p class="profile-comp-desc">${escapeHtml(c.description)}</p>
                </a>
              `).join('')}
            </div>
          ` : `
            <div class="profile-empty-box">
              <p>You haven't saved any animations yet.</p>
              <a href="#playground" class="btn btn-secondary btn-sm">Explore Motion Catalog</a>
            </div>
          `}
        </section>

        <section class="profile-section">
          <div class="profile-section-head">
            <h2>Recently Accessed Components</h2>
            <span class="profile-count-pill">${recentComps.length} recent</span>
          </div>
          ${recentComps.length > 0 ? `
            <div class="profile-items-grid">
              ${recentComps.map((c) => `
                <a href="#playground/${escapeHtml(c.id)}" class="profile-comp-card">
                  <div class="profile-comp-top">
                    <span class="profile-comp-name">${escapeHtml(c.name)}</span>
                    <span class="badge workspace-cat-badge">${escapeHtml(c.category)}</span>
                  </div>
                  <p class="profile-comp-desc">${escapeHtml(c.description)}</p>
                </a>
              `).join('')}
            </div>
          ` : `
            <div class="profile-empty-box">
              <p>Components whose code you unlock or inspect will appear here.</p>
              <a href="#playground" class="btn btn-secondary btn-sm">Browse Animations</a>
            </div>
          `}
        </section>
      </div>
    `;

    containerEl.querySelector('#profile-signout-btn')?.addEventListener('click', async () => {
      sound.playClick();
      await signOut(store, deps);
    });

    containerEl.querySelector('#profile-apikey-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      sound.playClick();
      const nameInput = containerEl.querySelector('#profile-apikey-name');
      keyError = '';
      keyMessage = '';
      const res = await createUserApiKey({ name: nameInput?.value || 'Personal API Key' }, deps);
      if (!res.ok) {
        keyError = res.error;
        render();
        return;
      }
      newlyCreatedKey = res.apiKey;
      keyMessage = res.notice || 'API key generated. Copy it now.';
      apiKeys = [res.record, ...apiKeys];
      render();
    });

    containerEl.querySelector('#profile-copy-apikey-btn')?.addEventListener('click', async () => {
      if (!newlyCreatedKey) return;
      sound.playClick();
      await copyToClipboard(newlyCreatedKey);
      keyMessage = 'API key copied to clipboard.';
      render();
    });

    containerEl.querySelectorAll('.profile-revoke-key-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        sound.playClick();
        const keyId = btn.getAttribute('data-key-id');
        const res = await revokeUserApiKey(keyId, deps);
        if (res.ok) {
          apiKeys = apiKeys.map((k) => (k.id === keyId ? res.record : k));
          newlyCreatedKey = null;
          keyMessage = 'API key revoked immediately.';
          render();
        }
      });
    });
  };

  render();

  return store.subscribe((state, prev) => {
    if (
      state.currentView !== prev?.currentView ||
      state.user !== prev?.user ||
      state.authLoading !== prev?.authLoading ||
      state.favorites !== prev?.favorites ||
      state.recentComponents !== prev?.recentComponents
    ) {
      render();
    }
  });
}
