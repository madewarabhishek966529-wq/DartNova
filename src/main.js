/**
 * DartNova Application Main Entry Point
 * Modern UI initialization: Command Palette, Ambient Spotlight, Audio Feedback, and Responsive Layout
 */

import { store } from './state.js';
import { setupRouter } from './router.js';
import { setupAccessibility } from './utils/accessibility.js';
import { setupCommandPalette } from './utils/command-palette.js';
import { setupMouseGlow } from './utils/mouse-glow.js';
import { sound } from './utils/audio.js';
import { initAuth, getPendingAuthAction, clearPendingAuthAction } from './utils/auth.js';
import { setupAuthModal, setupNavbarAuthUI } from './views/auth-modal.js';
import { setupProfileView } from './views/profile.js';
import { getComponentById } from './registry/components.js';
import { setupNavigation } from './playground/navigation.js';
import { setupPreview } from './playground/preview.js';
import { setupCodePanel } from './playground/code-panel.js';
import { setupResizer } from './playground/resizer.js';
import { renderLandingView } from './views/landing.js';
import { renderDocsView } from './views/docs.js';

document.addEventListener('DOMContentLoaded', () => {
  const landingContainer = document.querySelector('#view-landing');
  const playgroundContainer = document.querySelector('#view-playground');
  const docsContainer = document.querySelector('#view-docs');
  const profileContainer = document.querySelector('#view-profile');
  const mobileDrawer = document.querySelector('.mobile-nav-drawer');
  const mobileToggle = document.querySelector('#mobile-menu-toggle');

  // 1. Initialize Views
  if (landingContainer) {
    renderLandingView(landingContainer, store);
  }

  if (docsContainer) {
    renderDocsView(docsContainer, store);
  }

  if (profileContainer) {
    setupProfileView(profileContainer, store);
  }

  // 2. Initialize Playground Modules
  let previewControls = null;
  let codePanelControls = null;
  if (playgroundContainer) {
    const sidebarEl = playgroundContainer.querySelector('.playground-sidebar');
    const workspaceEl = playgroundContainer.querySelector('.playground-workspace');
    const resizerEl = playgroundContainer.querySelector('.playground-resizer');
    const codePanelEl = playgroundContainer.querySelector('.playground-code-panel');
    const playgroundViewEl = playgroundContainer.querySelector('.playground-view');

    setupNavigation(sidebarEl, store);
    previewControls = setupPreview(workspaceEl, store);
    if (resizerEl) {
      setupResizer(resizerEl, playgroundViewEl, store);
    }
    codePanelControls = setupCodePanel(codePanelEl, store);
  }

  // 3. Initialize Modern UI Utilities, Auth Modal & Post-Login Redirect Flow
  setupMouseGlow();
  const syncTabVisibility = () => {
    document.body.classList.toggle('tab-hidden', Boolean(document.hidden));
  };
  document.addEventListener('visibilitychange', syncTabVisibility);
  syncTabVisibility();
  setupCommandPalette(store);
  setupAuthModal(store);
  setupNavbarAuthUI(
    document.querySelector('#auth-controls'),
    document.querySelector('#mobile-auth-controls'),
    store
  );

  const handlePostLoginRedirect = () => {
    const pending = getPendingAuthAction();
    if (!pending) return;
    clearPendingAuthAction();

    if (pending.action === 'profile') {
      store.setState({ currentView: 'profile' });
      window.location.hash = 'profile';
      return;
    }

    if (pending.componentId) {
      const comp = getComponentById(pending.componentId);
      const current = store.getState();
      const preserveProps =
        current.selectedComponentId === comp.id &&
        current.componentProps &&
        Object.keys(current.componentProps).length > 0;
      store.setState({
        currentView: 'playground',
        playgroundMode: 'inspector',
        selectedComponentId: comp.id,
        componentProps: preserveProps ? current.componentProps : { ...comp.defaultProps },
        favoritesOnly: false,
        codeViewerOpen: true,
        codeTab: pending.codeTab || 'usage',
        mobileTab: 'code'
      });
      window.location.hash = `playground/${comp.id}`;

      setTimeout(() => {
        document.querySelector('.playground-code-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        codePanelControls?.executePendingAction?.(pending);
      }, 140);
    }
  };

  initAuth(store, { onAuthenticated: handlePostLoginRedirect });

  // 4. Audio Toggle in Header
  const soundBtn = document.querySelector('#sound-toggle-btn');
  if (soundBtn) {
    const updateSoundBtn = () => {
      const isMuted = sound.isMuted();
      soundBtn.classList.toggle('active', !isMuted);
      soundBtn.title = isMuted ? 'Enable audio feedback' : 'Disable audio feedback';
    };
    updateSoundBtn();

    soundBtn.addEventListener('click', () => {
      sound.toggle();
      updateSoundBtn();
    });
  }

  // 6. Mobile drawer toggle
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      sound.playClick();
      mobileDrawer.classList.toggle('open');
    });

    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
      });
    });
  }

  const siteHeader = document.querySelector('.site-header');

  // 7. View Switcher logic
  const updateView = (currentView, prevView) => {
    if (siteHeader) {
      siteHeader.classList.toggle('landing-mode', currentView === 'landing');
    }

    if (landingContainer) {
      landingContainer.classList.toggle('view-hidden', currentView !== 'landing');
    }
    if (playgroundContainer) {
      playgroundContainer.classList.toggle('view-hidden', currentView !== 'playground');
    }
    if (docsContainer) {
      docsContainer.classList.toggle('view-hidden', currentView !== 'docs');
    }
    if (profileContainer) {
      profileContainer.classList.toggle('view-hidden', currentView !== 'profile');
    }

    const state = store.getState();
    document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
      const href = link.getAttribute('href');
      const isActive = (currentView === 'landing' && href === '#landing') ||
                       (currentView === 'playground' && !state.favoritesOnly && href === '#playground') ||
                       (currentView === 'playground' && state.favoritesOnly && href === '#favorites') ||
                       (currentView === 'docs' && href === '#docs');
      link.classList.toggle('active', !!isActive);
    });

    const hash = window.location.hash || '';
    const isAnchorTarget = hash === '#components' || hash === '#categories' || hash.includes('featured');
    
    // Only scroll to top if actually changing views and not targeting an in-page section anchor
    if (prevView && prevView !== currentView && currentView !== 'playground' && !isAnchorTarget) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  let previousView = store.getState().currentView || 'landing';
  store.subscribe((state, prev) => {
    if (state.currentView !== prev?.currentView || state.favoritesOnly !== prev?.favoritesOnly) {
      const prevV = previousView;
      previousView = state.currentView;
      updateView(state.currentView, prevV);
    }
  });

  // Sync initial view state
  updateView(store.getState().currentView || 'landing');

  // 8. Playground IDE & Viewport Layout Manager
  const playgroundViewEl = document.querySelector('.playground-view');
  const updatePlaygroundLayout = (state) => {
    if (!playgroundViewEl) return;
    playgroundViewEl.classList.toggle('code-open', !!state.codeViewerOpen);
    playgroundViewEl.classList.toggle('code-layout-full', state.codeViewerLayout === 'full');
    playgroundViewEl.classList.toggle('code-layout-split', state.codeViewerLayout === 'split');

    const activeMobileTab = state.mobileTab || (state.codeViewerOpen ? 'code' : 'preview');
    const sidebar = document.querySelector('.playground-sidebar');
    const workspace = document.querySelector('.playground-workspace');
    const codePanel = document.querySelector('.playground-code-panel');

    if (sidebar && workspace && codePanel) {
      sidebar.classList.toggle('mobile-active', activeMobileTab === 'components');
      workspace.classList.toggle('mobile-active', activeMobileTab === 'preview');
      codePanel.classList.toggle('mobile-active', activeMobileTab === 'code');
    }

    document.querySelectorAll('.mobile-view-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === activeMobileTab);
    });
  };

  updatePlaygroundLayout(store.getState());

  store.subscribe((state, prev) => {
    if (
      state.codeViewerOpen !== prev?.codeViewerOpen ||
      state.codeViewerLayout !== prev?.codeViewerLayout ||
      state.playgroundMode !== prev?.playgroundMode ||
      state.mobileTab !== prev?.mobileTab
    ) {
      updatePlaygroundLayout(state);
    }
  });

  // Mobile Tabs for Playground
  const mobileTabButtons = document.querySelectorAll('.mobile-view-tab-btn');
  mobileTabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      sound.playClick();
      const tab = btn.getAttribute('data-tab');
      const updates = { 
        mobileTab: tab,
        codeViewerOpen: tab === 'code'
      };
      if (tab === 'code' && store.getState().playgroundMode === 'gallery') {
        updates.playgroundMode = 'inspector';
      }
      store.setState(updates);
    });
  });

  // Nav link click sounds
  document.querySelectorAll('.nav-link, .brand-link').forEach(link => {
    link.addEventListener('click', () => sound.playClick());
  });

  // 8. Accessibility & Keyboard shortcuts
  setupAccessibility(store, {
    onRestart: () => {
      if (previewControls?.restartCurrent) {
        previewControls.restartCurrent();
      }
    }
  });

  // 9. Setup Router
  setupRouter(store);
});
