import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { store } from '../src/state.js';
import { setupPreview } from '../src/playground/preview.js';
import { setupControls } from '../src/playground/controls.js';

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
});
