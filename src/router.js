/**
 * DartNova Router
 * Handles hash-based routing for static hosting compatibility
 */

import { getComponentById } from './registry/components.js';
import { openAuthModal, requireAuthOrPrompt, recordRecentComponent } from './utils/auth.js';

export function setupRouter(store) {
  const scrollToSection = (selector) => {
    const el = document.querySelector(selector);
    if (el) {
      const headerOffset = 75;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - headerOffset;
      window.scrollTo({
        top: Math.max(0, offsetPosition),
        behavior: 'smooth'
      });
    }
  };

  const handleRoute = () => {
    const hash = window.location.hash.replace(/^#\/?/, '') || 'landing';
    const parts = hash.split('/');
    const mainRoute = parts[0];
    const subRoute = parts[1];

    if (mainRoute === 'playground') {
      const current = store.getState();
      const compId = subRoute || current.selectedComponentId || 'pop-button';
      const comp = getComponentById(compId);
      const user = current.user;
      const preserveProps =
        current.selectedComponentId === comp.id &&
        current.componentProps &&
        Object.keys(current.componentProps).length > 0;
      const updates = {
        currentView: 'playground',
        selectedComponentId: comp.id,
        componentProps: preserveProps ? current.componentProps : { ...comp.defaultProps },
        favoritesOnly: false
      };
      if (user) {
        updates.recentComponents = recordRecentComponent(comp.id, user);
      }
      store.setState(updates);
    } else if (mainRoute === 'favorites') {
      store.setState({
        currentView: 'playground',
        favoritesOnly: true,
        filterStatus: 'all',
        selectedCategory: 'all'
      });
    } else if (mainRoute === 'docs') {
      store.setState({ currentView: 'docs' });
    } else if (mainRoute === 'profile') {
      if (!store.getState().user && !store.getState().authLoading) {
        requireAuthOrPrompt(store, {
          action: 'profile',
          message: 'Sign in to view your DartNova profile dashboard.'
        });
      }
      store.setState({ currentView: 'profile' });
    } else if (mainRoute === 'auth-callback') {
      // Server-side OAuth PKCE callback completed; handlePostLoginRedirect restores target component
      store.setState({ currentView: 'playground' });
    } else if (mainRoute === 'login' || mainRoute === 'register' || mainRoute === 'forgot-password' || mainRoute === 'reset-password') {
      openAuthModal(store, mainRoute);
    } else if (mainRoute === 'components' || mainRoute === 'featured-animations') {
      if (store.getState().currentView === 'landing') {
        scrollToSection('#featured-animations');
      } else {
        store.setState({ currentView: 'landing' });
        setTimeout(() => {
          scrollToSection('#featured-animations');
        }, 120);
      }
    } else if (mainRoute === 'categories' || mainRoute === 'categories-showcase') {
      const compId = store.getState().selectedComponentId || 'pop-button';
      const comp = getComponentById(compId);
      store.setState({
        currentView: 'playground',
        selectedComponentId: comp.id,
        componentProps: { ...comp.defaultProps },
        favoritesOnly: false
      });
    } else {
      store.setState({ currentView: 'landing' });
    }
  };

  // Intercept anchor clicks so clicking when already on #components still scrolls smoothly
  const handleAnchorClick = (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (href === '#components' || href === '#featured-animations') {
      if (store.getState().currentView === 'landing') {
        e.preventDefault();
        window.history.pushState(null, '', href);
        scrollToSection('#featured-animations');
      }
    }
  };

  document.addEventListener('click', handleAnchorClick);
  window.addEventListener('hashchange', handleRoute);
  handleRoute();

  return {
    navigate: (route) => {
      window.location.hash = route;
    },
    destroy: () => {
      document.removeEventListener('click', handleAnchorClick);
      window.removeEventListener('hashchange', handleRoute);
    }
  };
}
