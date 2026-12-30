/**
 * DartNova Authentication UI — Premium Login, Registration, Forgot Password, Reset Password & Navbar Menu
 * Matches DartNova dark neon-lime design system with accessible forms, password toggles, and smooth transitions.
 */

import { escapeHtml } from '../utils/security.js';
import { sound } from '../utils/audio.js';
import {
  isAuthConfigured,
  getUserDisplay,
  openAuthModal,
  closeAuthModal,
  signInWithOAuth,
  signInWithEmail,
  registerWithEmail,
  requestPasswordReset,
  completePasswordReset,
  signOut
} from '../utils/auth.js';

const GOOGLE_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.26-.96 2.33-2.04 3.04l3.3 2.56c1.92-1.77 3.04-4.38 3.04-7.48 0-.72-.06-1.42-.18-2.08H12z"/><path fill="#4285F4" d="M23.8 12.22c0-.72-.06-1.42-.18-2.08H12v3.9h5.5c-.24 1.26-.96 2.33-2.04 3.04l3.3 2.56c1.92-1.77 3.04-4.38 3.04-7.42z"/><path fill="#FBBC05" d="M5.28 14.28a7.18 7.18 0 0 1 0-4.56L1.98 7.16a11.98 11.98 0 0 0 0 9.68l3.3-2.56z"/><path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.9l-3.3-2.56c-.92.62-2.1.98-4.65.98-3.04 0-5.62-2.05-6.54-4.82l-3.3 2.56C4.14 21.3 7.79 24 12 24z"/><path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0 7.79 0 4.14 2.7 1.98 6.84l3.3 2.56C6.2 6.63 8.96 4.76 12 4.76z"/></svg>`;

const EYE_OPEN_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
const EYE_OFF_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;

const BRAND_MARK = `
  <div class="auth-brand-row">
    <div class="brand-icon auth-brand-icon">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M26 8L14 26H24L22 40L34 22H24L26 8Z" fill="#080808" stroke="#080808" stroke-width="1.5" stroke-linejoin="round"/>
      </svg>
    </div>
    <span class="auth-brand-name">DartNova</span>
  </div>
`;

export function setupAuthModal(store, deps = {}) {
  let modal = document.querySelector('#dartnova-auth-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'dartnova-auth-modal';
    modal.className = 'auth-modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'auth-modal-heading');
    document.body.appendChild(modal);
  }

  let busy = false;
  let fieldErrors = {};
  let legalPanel = null; // 'terms' | 'privacy' | null

  const renderFormBody = (mode, notice, authError, authSuccess) => {
    if (legalPanel) {
      const isTerms = legalPanel === 'terms';
      return `
        <div class="auth-legal-panel">
          <h2 id="auth-modal-heading" class="auth-heading">${isTerms ? 'Terms of Service' : 'Privacy Policy'}</h2>
          <p class="auth-subheading">
            ${isTerms
              ? 'DartNova provides interactive Flutter motion previews publicly and unlocks MIT-licensed Flutter source code for authenticated developers. Do not attempt to bypass rate limits or scrape protected endpoints.'
              : 'DartNova stores only your authentication identity (name, email, avatar) via Supabase Auth plus your saved favorites and recent animations protected by Row Level Security. Passwords are never stored in plaintext and are never logged.'}
          </p>
          <button type="button" class="btn btn-secondary auth-submit-btn" id="auth-legal-back-btn">Back to Registration</button>
        </div>
      `;
    }

    const noticeHtml = notice
      ? `<div class="auth-unlock-banner" role="note">
           <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
           <span>${escapeHtml(notice)}</span>
         </div>`
      : '';

    const alertHtml = authError
      ? `<div class="auth-alert auth-alert-error" role="alert">${escapeHtml(authError)}</div>`
      : authSuccess
      ? `<div class="auth-alert auth-alert-success" role="status">${escapeHtml(authSuccess)}</div>`
      : '';

    if (mode === 'forgot-password') {
      return `
        <h2 id="auth-modal-heading" class="auth-heading">Forgot your password?</h2>
        <p class="auth-subheading">Enter your account email and we'll send a secure password reset link.</p>
        ${alertHtml}
        <form id="auth-forgot-form" class="auth-form" novalidate>
          <div class="auth-field">
            <label for="auth-forgot-email">Email address</label>
            <input id="auth-forgot-email" name="email" type="email" autocomplete="email" required placeholder="you@company.com" aria-invalid="${Boolean(fieldErrors.email)}" />
            ${fieldErrors.email ? `<span class="auth-field-error">${escapeHtml(fieldErrors.email)}</span>` : ''}
          </div>
          <button type="submit" class="btn btn-primary auth-submit-btn" ${busy ? 'disabled' : ''}>
            ${busy ? '<span class="auth-spinner" aria-hidden="true"></span><span>Sending link...</span>' : '<span>Send Reset Link</span>'}
          </button>
        </form>
        <div class="auth-footer-switch">
          <span>Remembered your password?</span>
          <button type="button" class="auth-link-btn" data-auth-switch="login">Back to Sign In</button>
        </div>
      `;
    }

    if (mode === 'reset-password') {
      return `
        <h2 id="auth-modal-heading" class="auth-heading">Set a new password</h2>
        <p class="auth-subheading">Use at least 8 characters with uppercase, lowercase, and a number.</p>
        ${alertHtml}
        <form id="auth-reset-form" class="auth-form" novalidate>
          <div class="auth-field">
            <label for="auth-reset-password">New password</label>
            <div class="auth-password-wrap">
              <input id="auth-reset-password" name="password" type="password" autocomplete="new-password" required placeholder="••••••••" aria-invalid="${Boolean(fieldErrors.password)}" />
              <button type="button" class="auth-eye-btn" data-toggle-pass="auth-reset-password" aria-label="Show password">${EYE_OPEN_ICON}</button>
            </div>
            ${fieldErrors.password ? `<span class="auth-field-error">${escapeHtml(fieldErrors.password)}</span>` : ''}
          </div>
          <div class="auth-field">
            <label for="auth-reset-confirm">Confirm new password</label>
            <div class="auth-password-wrap">
              <input id="auth-reset-confirm" name="confirmPassword" type="password" autocomplete="new-password" required placeholder="••••••••" aria-invalid="${Boolean(fieldErrors.confirmPassword)}" />
              <button type="button" class="auth-eye-btn" data-toggle-pass="auth-reset-confirm" aria-label="Show password">${EYE_OPEN_ICON}</button>
            </div>
            ${fieldErrors.confirmPassword ? `<span class="auth-field-error">${escapeHtml(fieldErrors.confirmPassword)}</span>` : ''}
          </div>
          <button type="submit" class="btn btn-primary auth-submit-btn" ${busy ? 'disabled' : ''}>
            ${busy ? '<span class="auth-spinner" aria-hidden="true"></span><span>Updating...</span>' : '<span>Update Password</span>'}
          </button>
        </form>
      `;
    }

    if (mode === 'register') {
      return `
        <h2 id="auth-modal-heading" class="auth-heading">Create your account</h2>
        <p class="auth-subheading">Unlock Flutter &amp; Dart source code, downloads, and cloud-synced favorites.</p>
        ${noticeHtml}
        ${alertHtml}
        <button type="button" class="auth-google-btn" id="auth-google-btn" ${busy ? 'disabled' : ''}>
          ${GOOGLE_ICON}
          <span>Continue with Google</span>
        </button>
        <div class="auth-divider"><span>or register with email</span></div>
        <form id="auth-register-form" class="auth-form" novalidate>
          <div class="auth-field">
            <label for="auth-reg-name">Full name</label>
            <input id="auth-reg-name" name="fullName" type="text" autocomplete="name" required placeholder="Ada Lovelace" aria-invalid="${Boolean(fieldErrors.fullName)}" />
            ${fieldErrors.fullName ? `<span class="auth-field-error">${escapeHtml(fieldErrors.fullName)}</span>` : ''}
          </div>
          <div class="auth-field">
            <label for="auth-reg-email">Email address</label>
            <input id="auth-reg-email" name="email" type="email" autocomplete="email" required placeholder="you@company.com" aria-invalid="${Boolean(fieldErrors.email)}" />
            ${fieldErrors.email ? `<span class="auth-field-error">${escapeHtml(fieldErrors.email)}</span>` : ''}
          </div>
          <div class="auth-field">
            <label for="auth-reg-password">Password</label>
            <div class="auth-password-wrap">
              <input id="auth-reg-password" name="password" type="password" autocomplete="new-password" required placeholder="Min. 8 chars, A-z & 0-9" aria-invalid="${Boolean(fieldErrors.password)}" />
              <button type="button" class="auth-eye-btn" data-toggle-pass="auth-reg-password" aria-label="Show password">${EYE_OPEN_ICON}</button>
            </div>
            ${fieldErrors.password ? `<span class="auth-field-error">${escapeHtml(fieldErrors.password)}</span>` : ''}
          </div>
          <div class="auth-field">
            <label for="auth-reg-confirm">Confirm password</label>
            <div class="auth-password-wrap">
              <input id="auth-reg-confirm" name="confirmPassword" type="password" autocomplete="new-password" required placeholder="Re-enter password" aria-invalid="${Boolean(fieldErrors.confirmPassword)}" />
              <button type="button" class="auth-eye-btn" data-toggle-pass="auth-reg-confirm" aria-label="Show password">${EYE_OPEN_ICON}</button>
            </div>
            ${fieldErrors.confirmPassword ? `<span class="auth-field-error">${escapeHtml(fieldErrors.confirmPassword)}</span>` : ''}
          </div>
          <label class="auth-terms-row">
            <input type="checkbox" id="auth-reg-terms" name="acceptTerms" checked />
            <span>I agree to the <button type="button" class="auth-inline-link" data-legal="terms">Terms of Service</button> and <button type="button" class="auth-inline-link" data-legal="privacy">Privacy Policy</button>.</span>
          </label>
          ${fieldErrors.acceptTerms ? `<span class="auth-field-error">${escapeHtml(fieldErrors.acceptTerms)}</span>` : ''}
          <button type="submit" class="btn btn-primary auth-submit-btn" ${busy ? 'disabled' : ''}>
            ${busy ? '<span class="auth-spinner" aria-hidden="true"></span><span>Creating account...</span>' : '<span>Create Account</span>'}
          </button>
        </form>
        <div class="auth-footer-switch">
          <span>Already have an account?</span>
          <button type="button" class="auth-link-btn" data-auth-switch="login">Sign in</button>
        </div>
      `;
    }

    // Default: Login mode
    return `
      <h2 id="auth-modal-heading" class="auth-heading">Welcome back</h2>
      <p class="auth-subheading">Sign in to access protected Flutter source code and your saved library.</p>
      ${noticeHtml}
      ${alertHtml}
      <button type="button" class="auth-google-btn" id="auth-google-btn" ${busy ? 'disabled' : ''}>
        ${GOOGLE_ICON}
        <span>Continue with Google</span>
      </button>
      <div class="auth-divider"><span>or sign in with email</span></div>
      <form id="auth-login-form" class="auth-form" novalidate>
        <div class="auth-field">
          <label for="auth-login-email">Email address</label>
          <input id="auth-login-email" name="email" type="email" autocomplete="email" required placeholder="you@company.com" aria-invalid="${Boolean(fieldErrors.email)}" />
          ${fieldErrors.email ? `<span class="auth-field-error">${escapeHtml(fieldErrors.email)}</span>` : ''}
        </div>
        <div class="auth-field">
          <div class="auth-label-split">
            <label for="auth-login-password">Password</label>
            <button type="button" class="auth-link-btn auth-forgot-link" data-auth-switch="forgot-password">Forgot password?</button>
          </div>
          <div class="auth-password-wrap">
            <input id="auth-login-password" name="password" type="password" autocomplete="current-password" required placeholder="••••••••" aria-invalid="${Boolean(fieldErrors.password)}" />
            <button type="button" class="auth-eye-btn" data-toggle-pass="auth-login-password" aria-label="Show password">${EYE_OPEN_ICON}</button>
          </div>
          ${fieldErrors.password ? `<span class="auth-field-error">${escapeHtml(fieldErrors.password)}</span>` : ''}
        </div>
        <button type="submit" class="btn btn-primary auth-submit-btn" ${busy ? 'disabled' : ''}>
          ${busy ? '<span class="auth-spinner" aria-hidden="true"></span><span>Signing in...</span>' : '<span>Sign In</span>'}
        </button>
      </form>
      <div class="auth-footer-switch">
        <span>New to DartNova?</span>
        <button type="button" class="auth-link-btn" data-auth-switch="register">Create an account</button>
      </div>
    `;
  };

  const render = () => {
    const {
      authModalOpen = false,
      authModalMode = 'login',
      authModalNotice = '',
      authError = null,
      authSuccess = null
    } = store.getState();

    modal.classList.toggle('open', Boolean(authModalOpen));
    modal.setAttribute('aria-hidden', String(!authModalOpen));

    if (!authModalOpen) {
      modal.innerHTML = '';
      legalPanel = null;
      fieldErrors = {};
      return;
    }

    modal.innerHTML = `
      <div class="auth-modal-card">
        <button type="button" class="auth-modal-close" id="auth-modal-close" aria-label="Close authentication modal">✕</button>
        ${BRAND_MARK}
        ${renderFormBody(authModalMode, authModalNotice, authError, authSuccess)}
      </div>
    `;

    // Close button
    modal.querySelector('#auth-modal-close')?.addEventListener('click', () => {
      sound.playClick();
      closeAuthModal(store);
    });

    // Mode switch buttons
    modal.querySelectorAll('[data-auth-switch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playClick();
        fieldErrors = {};
        legalPanel = null;
        store.setState({
          authModalMode: btn.getAttribute('data-auth-switch'),
          authError: null,
          authSuccess: null
        });
      });
    });

    // Terms & Privacy inline panels
    modal.querySelectorAll('[data-legal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        legalPanel = btn.getAttribute('data-legal');
        render();
      });
    });
    modal.querySelector('#auth-legal-back-btn')?.addEventListener('click', () => {
      legalPanel = null;
      render();
    });

    // Password visibility toggles
    modal.querySelectorAll('[data-toggle-pass]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = modal.querySelector(`#${btn.getAttribute('data-toggle-pass')}`);
        if (!input) return;
        const showing = input.type === 'text';
        input.type = showing ? 'password' : 'text';
        btn.innerHTML = showing ? EYE_OPEN_ICON : EYE_OFF_ICON;
        btn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
      });
    });

    // Google Sign-In
    modal.querySelector('#auth-google-btn')?.addEventListener('click', async () => {
      sound.playClick();
      busy = true;
      store.setState({ authError: null, authSuccess: null });
      render();
      const res = await signInWithOAuth('google', deps.client);
      busy = false;
      if (!res.ok) {
        store.setState({ authError: res.error });
      }
    });

    // Login Form Submit
    modal.querySelector('#auth-login-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      sound.playClick();
      const fd = new FormData(e.currentTarget);
      busy = true;
      fieldErrors = {};
      store.setState({ authError: null, authSuccess: null });
      render();

      const res = await signInWithEmail(
        { email: String(fd.get('email') || ''), password: String(fd.get('password') || '') },
        deps
      );
      busy = false;
      if (!res.ok) {
        fieldErrors = res.fieldErrors || {};
        store.setState({ authError: res.error });
        render();
        return;
      }
      store.setState({ authModalOpen: false, authError: null, authSuccess: null });
    });

    // Registration Form Submit
    modal.querySelector('#auth-register-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      sound.playClick();
      const fd = new FormData(e.currentTarget);
      busy = true;
      fieldErrors = {};
      store.setState({ authError: null, authSuccess: null });
      render();

      const res = await registerWithEmail(
        {
          fullName: String(fd.get('fullName') || ''),
          email: String(fd.get('email') || ''),
          password: String(fd.get('password') || ''),
          confirmPassword: String(fd.get('confirmPassword') || ''),
          acceptTerms: Boolean(modal.querySelector('#auth-reg-terms')?.checked)
        },
        deps
      );
      busy = false;
      if (!res.ok) {
        fieldErrors = res.fieldErrors || {};
        store.setState({ authError: res.error });
        render();
        return;
      }
      if (res.emailConfirmationRequired) {
        store.setState({ authError: null, authSuccess: res.message });
        render();
      } else {
        store.setState({ authModalOpen: false, authError: null, authSuccess: null });
      }
    });

    // Forgot Password Form Submit
    modal.querySelector('#auth-forgot-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      sound.playClick();
      const fd = new FormData(e.currentTarget);
      busy = true;
      fieldErrors = {};
      store.setState({ authError: null, authSuccess: null });
      render();

      const res = await requestPasswordReset(String(fd.get('email') || ''), deps);
      busy = false;
      if (!res.ok) {
        fieldErrors = res.fieldErrors || {};
        store.setState({ authError: res.error });
        render();
        return;
      }
      store.setState({ authError: null, authSuccess: res.message });
      render();
    });

    // Password Reset Form Submit
    modal.querySelector('#auth-reset-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      sound.playClick();
      const fd = new FormData(e.currentTarget);
      busy = true;
      fieldErrors = {};
      store.setState({ authError: null, authSuccess: null });
      render();

      const res = await completePasswordReset(
        {
          password: String(fd.get('password') || ''),
          confirmPassword: String(fd.get('confirmPassword') || '')
        },
        deps.client
      );
      busy = false;
      if (!res.ok) {
        fieldErrors = res.fieldErrors || {};
        store.setState({ authError: res.error });
        render();
        return;
      }
      store.setState({ authError: null, authSuccess: res.message });
      render();
      setTimeout(() => closeAuthModal(store), 1400);
    });
  };

  const onBackdropClick = (e) => {
    if (e.target === modal) closeAuthModal(store);
  };
  const onKeyDown = (e) => {
    if (e.key === 'Escape' && store.getState().authModalOpen) {
      closeAuthModal(store);
    }
  };

  modal.addEventListener('click', onBackdropClick);
  window.addEventListener('keydown', onKeyDown);

  render();

  const unsubscribe = store.subscribe((state, prev) => {
    if (
      state.authModalOpen !== prev?.authModalOpen ||
      state.authModalMode !== prev?.authModalMode ||
      state.authModalNotice !== prev?.authModalNotice ||
      state.authError !== prev?.authError ||
      state.authSuccess !== prev?.authSuccess
    ) {
      render();
    }
  });

  return () => {
    modal.removeEventListener('click', onBackdropClick);
    window.removeEventListener('keydown', onKeyDown);
    unsubscribe();
  };
}

/**
 * Navbar & Mobile Drawer Authentication State UI
 * Guest: Sign In / Get Started
 * Authenticated: Profile Avatar / Account Menu (Profile, Favorites, Sign Out)
 */
export function setupNavbarAuthUI(headerMount, mobileMount, store, deps = {}) {
  const configured = deps.client !== undefined ? Boolean(deps.client) : isAuthConfigured();
  if (!configured) {
    if (headerMount) headerMount.innerHTML = '';
    if (mobileMount) mobileMount.innerHTML = '';
    return () => {};
  }

  let menuOpen = false;

  const render = () => {
    const { user, authLoading } = store.getState();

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
                <a href="#profile" class="auth-dropdown-link" role="menuitem">Profile Dashboard</a>
                <a href="#favorites" class="auth-dropdown-link" role="menuitem">Saved Favorites</a>
                <button type="button" class="auth-dropdown-action auth-signout-btn" role="menuitem">Sign out</button>
              </div>
            ` : ''}
          </div>
        `;
      } else {
        headerMount.innerHTML = `
          <div class="auth-guest-actions">
            <button type="button" class="btn btn-ghost auth-signin-btn" id="nav-signin-btn">Sign In</button>
            <button type="button" class="btn btn-secondary auth-getstarted-btn" id="nav-getstarted-btn">Get Started</button>
          </div>
        `;
      }

      headerMount.querySelector('#nav-signin-btn')?.addEventListener('click', () => {
        sound.playClick();
        openAuthModal(store, 'login', '');
      });
      headerMount.querySelector('#nav-getstarted-btn')?.addEventListener('click', () => {
        sound.playClick();
        openAuthModal(store, 'register', '');
      });
      headerMount.querySelector('#auth-menu-toggle')?.addEventListener('click', (e) => {
        e.stopPropagation();
        sound.playClick();
        menuOpen = !menuOpen;
        render();
      });
      headerMount.querySelectorAll('.auth-dropdown-link').forEach((link) => {
        link.addEventListener('click', () => {
          menuOpen = false;
          render();
        });
      });
      headerMount.querySelector('.auth-signout-btn')?.addEventListener('click', async () => {
        sound.playClick();
        menuOpen = false;
        await signOut(store, deps.client);
      });
    }

    if (mobileMount) {
      if (user) {
        const info = getUserDisplay(user);
        mobileMount.innerHTML = `
          <div class="mobile-auth-signed-in">
            <a href="#profile" class="mobile-auth-user mobile-profile-link">
              <span class="auth-avatar auth-avatar-initial">${escapeHtml(info.initial)}</span>
              <div>
                <div class="auth-dropdown-name">${escapeHtml(info.name)}</div>
                ${info.email ? `<div class="auth-dropdown-email">${escapeHtml(info.email)}</div>` : ''}
              </div>
            </a>
            <button type="button" class="btn btn-secondary mobile-auth-signout" style="width:100%;">Sign out</button>
          </div>
        `;
        mobileMount.querySelector('.mobile-profile-link')?.addEventListener('click', () => {
          document.querySelector('.mobile-nav-drawer')?.classList.remove('open');
        });
        mobileMount.querySelector('.mobile-auth-signout')?.addEventListener('click', async () => {
          sound.playClick();
          document.querySelector('.mobile-nav-drawer')?.classList.remove('open');
          await signOut(store, deps.client);
        });
      } else {
        mobileMount.innerHTML = `
          <div class="mobile-auth-buttons">
            <button type="button" class="btn btn-secondary mobile-signin-btn" style="width:100%;">Sign In</button>
            <button type="button" class="btn btn-primary mobile-getstarted-btn" style="width:100%;">Get Started</button>
          </div>
        `;
        mobileMount.querySelector('.mobile-signin-btn')?.addEventListener('click', () => {
          sound.playClick();
          document.querySelector('.mobile-nav-drawer')?.classList.remove('open');
          openAuthModal(store, 'login', '');
        });
        mobileMount.querySelector('.mobile-getstarted-btn')?.addEventListener('click', () => {
          sound.playClick();
          document.querySelector('.mobile-nav-drawer')?.classList.remove('open');
          openAuthModal(store, 'register', '');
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
    if (state.user !== prev?.user || state.authLoading !== prev?.authLoading) {
      if (state.user !== prev?.user) menuOpen = false;
      render();
    }
  });

  return () => {
    document.removeEventListener('click', handleOutsideClick);
    window.removeEventListener('keydown', handleKeyDown);
    unsubscribe();
  };
}
