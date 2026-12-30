import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import { store } from '../src/state.js';
import { setupPreview } from '../src/playground/preview.js';
import { setupControls } from '../src/playground/controls.js';
import { setupNavigation } from '../src/playground/navigation.js';
import { renderLandingView } from '../src/views/landing.js';

describe('Playground Preview & Controls Lifecycle Architecture', () => {
  let workspaceEl;
  let previewHandle;

  beforeEach(() => {
    document.body.innerHTML = '';
    workspaceEl = document.createElement('section');
    workspaceEl.className = 'playground-workspace';
    document.body.appendChild(workspaceEl);

    store.setState({
      currentView: 'playground',
      selectedComponentId: 'pop-button',
      playgroundMode: 'inspector',
      componentProps: { label: 'Explore Motion', duration: 250, accentColor: '#C5FF35' }
    });
  });

  afterEach(() => {
    if (previewHandle?.destroy) {
      previewHandle.destroy();
      previewHandle = null;
    }
  });

  it('preserves active input DOM node during live prop edits and does not leak store listeners', () => {
    const baseListenerCount = store.listeners.size;
    previewHandle = setupPreview(workspaceEl, store);

    // Expect preview listener + controls listener (2 total)
    expect(store.listeners.size).toBe(baseListenerCount + 2);

    const textInput = workspaceEl.querySelector('#ctrl-label');
    expect(textInput).toBeTruthy();

    // Simulate typing into text prop
    textInput.focus();
    textInput.value = 'Custom Label';
    textInput.dispatchEvent(new Event('input', { bubbles: true }));

    // Same DOM node must remain mounted (not destroyed by workspace innerHTML rebuild)
    expect(workspaceEl.querySelector('#ctrl-label')).toBe(textInput);
    expect(store.getState().componentProps.label).toBe('Custom Label');
    expect(store.listeners.size).toBe(baseListenerCount + 2);

    // Switching components multiple times must not accumulate controls listeners
    store.setState({ selectedComponentId: 'cursor-card', componentProps: {} });
    store.setState({ selectedComponentId: 'typing-text', componentProps: {} });
    store.setState({ selectedComponentId: 'pop-button', componentProps: {} });
    expect(store.listeners.size).toBe(baseListenerCount + 2);

    // Leaving playground cleans up controls listener; returning restores cleanly
    store.setState({ currentView: 'landing' });
    expect(store.listeners.size).toBe(baseListenerCount + 1);
    store.setState({ currentView: 'playground' });
    expect(store.listeners.size).toBe(baseListenerCount + 2);

    // Destroying preview removes all listeners
    previewHandle.destroy();
    previewHandle = null;
    expect(store.listeners.size).toBe(baseListenerCount);
  });

  it('escapes untrusted prop values in controls.js to prevent attribute injection XSS', () => {
    const mountEl = document.createElement('div');
    document.body.appendChild(mountEl);

    store.setState({
      selectedComponentId: 'pop-button',
      componentProps: { label: '" autofocus onfocus="window.__xss=1' }
    });

    const cleanup = setupControls(mountEl, store);
    try {
      const input = mountEl.querySelector('#ctrl-label');
      expect(input).toBeTruthy();
      expect(input.getAttribute('onfocus')).toBeNull();
      expect(input.value).toBe('" autofocus onfocus="window.__xss=1');
    } finally {
      cleanup();
    }
  });

  it('syncs control values back to defaults when Reset button is clicked', () => {
    previewHandle = setupPreview(workspaceEl, store);
    const slider = workspaceEl.querySelector('#ctrl-duration');
    const valDisplay = workspaceEl.querySelector('#val-duration');

    slider.value = '500';
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    expect(valDisplay.textContent).toBe('500ms');

    const resetBtn = workspaceEl.querySelector('#toolbar-reset-btn');
    resetBtn.click();

    expect(workspaceEl.querySelector('#ctrl-duration').value).toBe('250');
    expect(workspaceEl.querySelector('#val-duration').textContent).toBe('250ms');
  });

  it('omits removed header badges and AMOLED/Grid canvas modes while keeping Dark/Light toggle', () => {
    previewHandle = setupPreview(workspaceEl, store);

    expect(workspaceEl.textContent).not.toContain('Flutter 3.x+');
    expect(workspaceEl.textContent).not.toContain('0 Pub Deps');
    expect(workspaceEl.querySelector('[data-bg="black"]')).toBeNull();
    expect(workspaceEl.querySelector('[data-bg="grid"]')).toBeNull();
    expect(workspaceEl.querySelector('[data-bg="default"]')).toBeTruthy();
    expect(workspaceEl.querySelector('[data-bg="light"]')).toBeTruthy();

    workspaceEl.querySelector('[data-bg="light"]').click();
    expect(store.getState().canvasBg).toBe('light');
    expect(workspaceEl.querySelector('.preview-canvas-wrapper').classList.contains('canvas-bg-light')).toBe(true);
  });

  it('omits color theme picker in index.html and categories showcase on landing view', () => {
    const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
    expect(html).not.toContain('accent-picker');
    expect(html).not.toContain('accent-dot-btn');

    const landingEl = document.createElement('div');
    document.body.appendChild(landingEl);
    store.setState({ currentView: 'landing' });
    renderLandingView(landingEl, store);

    expect(landingEl.querySelector('#categories-showcase')).toBeNull();
    expect(landingEl.textContent).not.toContain('Explore by Category');
  });

  it('preserves sidebar search input node while typing and filters debounced results', () => {
    vi.useFakeTimers();
    const sidebarEl = document.createElement('aside');
    document.body.appendChild(sidebarEl);
    const cleanupNav = setupNavigation(sidebarEl, store);

    try {
      const searchInput = sidebarEl.querySelector('#component-search');
      expect(searchInput).toBeTruthy();
      searchInput.focus();
      searchInput.value = 'neon-gauge';
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));

      vi.advanceTimersByTime(100);

      // Search input element must remain the exact same node (no focus loss)
      expect(sidebarEl.querySelector('#component-search')).toBe(searchInput);
      expect(store.getState().searchQuery).toBe('neon-gauge');
    } finally {
      cleanupNav();
      vi.useRealTimers();
    }
  });
});
