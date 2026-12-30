/**
 * DartNova User Profile Dashboard View (#profile)
 * Displays authenticated user profile, account creation date, saved favorites,
 * recently accessed components, and sign-out action.
 */

import { COMPONENTS } from '../registry/components.js';
import { escapeHtml } from '../utils/security.js';
import { sound } from '../utils/audio.js';
import { getUserDisplay, getRecentComponents, signOut, requireAuthOrPrompt } from '../utils/auth.js';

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

    const info = getUserDisplay(user);
    const favComps = favorites
      .map(id => COMPONENTS.find(c => c.id === id))
      .filter(Boolean);

    const recentSource = recentComponents.length ? recentComponents : getRecentComponents(user.id);
    const recentComps = recentSource
      .map(entry => {
        const comp = COMPONENTS.find(c => c.id === entry.id);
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

        <section class="profile-section">
          <div class="profile-section-head">
            <h2>Saved Animations</h2>
            <span class="profile-count-pill">${favComps.length} saved</span>
          </div>
          ${favComps.length > 0 ? `
            <div class="profile-items-grid">
              ${favComps.map(c => `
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
              ${recentComps.map(c => `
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
      await signOut(store, deps.client);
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
