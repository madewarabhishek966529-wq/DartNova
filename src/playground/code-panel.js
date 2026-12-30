/**
 * Playground Code Panel — Server-Authorized Protected Flutter Code Viewer
 * - Parameters & API tab stays publicly accessible.
 * - Widget Usage, Complete Implementation, Copy Code, Download .dart, and Run in DartPad
 *   require an authenticated session verified server-side on /api/components/:id/code and /download.
 */

import { getComponentById } from '../registry/components.js';
import { highlightDart } from '../utils/highlighter.js';
import { copyToClipboard } from '../utils/clipboard.js';
import { sound } from '../utils/audio.js';
import { escapeHtml } from '../utils/security.js';
import { openCodeInDartPad } from '../utils/code-generator.js';
import {
  requireAuthOrPrompt,
  fetchProtectedComponentCode,
  downloadProtectedComponentCode,
  recordRecentComponent
} from '../utils/auth.js';

export function setupCodePanel(codePanelEl, store, deps = {}) {
  if (!codePanelEl) return { executePendingAction: async () => {}, destroy: () => {} };

  let fetchSeq = 0;
  let loadedCode = null; // { componentId, propsKey, usageSnippet, standaloneApp, rawFullCode }
  let loadingCode = false;
  let codeError = null;
  let statusToast = '';
  let toastTimer = null;

  const setToast = (msg) => {
    clearTimeout(toastTimer);
    statusToast = msg;
    render();
    if (msg) {
      toastTimer = setTimeout(() => {
        statusToast = '';
        render();
      }, 2600);
    }
  };

  const getPropsKey = (comp, componentProps) => {
    const merged = { ...comp.defaultProps, ...componentProps };
    return { merged, key: `${comp.id}:${JSON.stringify(merged)}` };
  };

  const ensureCodeLoaded = async (comp, mergedProps, propsKey) => {
    const { user } = store.getState();
    if (!user) {
      loadedCode = null;
      loadingCode = false;
      codeError = null;
      return null;
    }

    if (loadedCode && loadedCode.propsKey === propsKey) {
      return loadedCode;
    }

    const reqId = ++fetchSeq;
    loadingCode = true;
    codeError = null;
    render();

    const res = await fetchProtectedComponentCode(comp.id, mergedProps, { ...deps, userId: user.id });
    if (reqId !== fetchSeq) return null;

    loadingCode = false;
    if (!res.ok) {
      loadedCode = null;
      codeError = res.error || 'Unable to unlock source code.';
      if (res.status === 401) {
        store.setState({ user: null });
      }
      render();
      return null;
    }

    loadedCode = {
      componentId: comp.id,
      propsKey,
      usageSnippet: res.data.usageSnippet || '',
      standaloneApp: res.data.standaloneApp || '',
      rawFullCode: res.data.rawFullCode || ''
    };
    codeError = null;

    const updatedRecents = recordRecentComponent(comp.id, user, deps.fetchImpl);
    store.setState({ recentComponents: updatedRecents });
    render();
    return loadedCode;
  };

  const renderLockedGateHtml = (comp) => `
    <div class="code-locked-gate" data-locked="true">
      <div class="code-locked-backdrop-lines" aria-hidden="true">
        <span style="width: 58%;"></span>
        <span style="width: 74%;"></span>
        <span style="width: 44%;"></span>
        <span style="width: 82%;"></span>
        <span style="width: 63%;"></span>
        <span style="width: 52%;"></span>
        <span style="width: 79%;"></span>
        <span style="width: 40%;"></span>
      </div>
      <div class="code-locked-card">
        <div class="code-locked-icon" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
        </div>
        <h3>Flutter Source Code Locked</h3>
        <p>Sign in to unlock the code and start building. Access clean Dart implementations, 1-click copy, and <code>.dart</code> downloads for <strong>${escapeHtml(comp.name)}</strong>.</p>
        <div class="code-locked-actions">
          <button type="button" class="btn btn-primary" id="gate-signin-btn">Sign In to Unlock Code</button>
          <button type="button" class="btn btn-secondary" id="gate-register-btn">Create Account</button>
        </div>
      </div>
    </div>
  `;

  const render = () => {
    const {
      selectedComponentId,
      codeTab = 'usage',
      componentProps = {},
      playgroundMode = 'inspector',
      user = null
    } = store.getState();

    if (playgroundMode === 'gallery') {
      codePanelEl.style.display = 'none';
      return;
    }
    codePanelEl.style.display = '';

    const comp = getComponentById(selectedComponentId);
    const { merged: props, key: propsKey } = getPropsKey(comp, componentProps);

    if (!user) {
      loadedCode = null;
      loadingCode = false;
      codeError = null;
    } else if (codeTab !== 'params' && (!loadedCode || loadedCode.propsKey !== propsKey) && !loadingCode && !codeError) {
      ensureCodeLoaded(comp, props, propsKey);
    }

    const activeCode =
      user && loadedCode && loadedCode.propsKey === propsKey
        ? codeTab === 'full'
          ? loadedCode.standaloneApp
          : loadedCode.usageSnippet
        : '';

    const lines = activeCode ? activeCode.split('\n') : [];
    const lineNumbersHtml = lines.map((_, i) => `<span class="ide-line-num">${i + 1}</span>`).join('');

    let editorBodyHtml = '';
    if (codeTab === 'params') {
      editorBodyHtml = `
        <div class="ide-params-container">
          <div class="ide-params-header">
            <h3 class="ide-params-title">${escapeHtml(comp.name)} — Flutter API Reference</h3>
            <p class="ide-params-desc">${escapeHtml(comp.description)}</p>
          </div>
          <div class="ide-table-wrapper">
            <table class="ide-params-table">
              <thead>
                <tr>
                  <th>Parameter</th>
                  <th>Type</th>
                  <th>Default</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                ${(comp.params && comp.params.length > 0)
                  ? comp.params.map(p => `
                      <tr>
                        <td class="col-param-name"><code>${escapeHtml(p.name)}</code></td>
                        <td class="col-param-type"><code>${escapeHtml(p.type)}</code></td>
                        <td class="col-param-default"><code>${escapeHtml(p.defaultVal)}</code></td>
                        <td class="col-param-desc">${escapeHtml(p.description)}</td>
                      </tr>
                    `).join('')
                  : `<tr><td colspan="4" style="text-align:center; padding:1.5rem; color:var(--text-muted);">No configurable parameters required.</td></tr>`}
              </tbody>
            </table>
          </div>
          <div class="ide-notes-card">
            <div class="ide-notes-title">
              <span>Flutter Integration Guide</span>
            </div>
            <p class="ide-notes-text">${escapeHtml(comp.notes || 'Mount inside a MaterialApp/Scaffold. AnimationController resources are disposed cleanly.')}</p>
          </div>
        </div>
      `;
    } else if (!user) {
      editorBodyHtml = renderLockedGateHtml(comp);
    } else if (loadingCode) {
      editorBodyHtml = `
        <div class="code-loading-skeleton" aria-busy="true" aria-label="Loading protected Flutter code">
          <div class="code-skeleton-line" style="width:42%;"></div>
          <div class="code-skeleton-line" style="width:68%;"></div>
          <div class="code-skeleton-line" style="width:55%;"></div>
          <div class="code-skeleton-line" style="width:76%;"></div>
          <div class="code-skeleton-line" style="width:48%;"></div>
          <div class="code-skeleton-line" style="width:64%;"></div>
        </div>
      `;
    } else if (codeError) {
      editorBodyHtml = `
        <div class="code-locked-gate">
          <div class="code-locked-card" role="alert">
            <h3>Unable to Load Source Code</h3>
            <p>${escapeHtml(codeError)}</p>
            <div class="code-locked-actions">
              <button type="button" class="btn btn-primary" id="code-retry-btn">Retry</button>
            </div>
          </div>
        </div>
      `;
    } else {
      editorBodyHtml = `
        <div class="ide-code-scrollable">
          <div class="ide-line-numbers-gutter">${lineNumbersHtml}</div>
          <pre class="ide-code-pre"><code>${highlightDart(activeCode)}</code></pre>
        </div>
      `;
    }

    codePanelEl.innerHTML = `
      <div class="ide-tab-bar">
        <div class="ide-tabs-left">
          <div class="ide-file-tab-item active" title="lib/widgets/${escapeHtml(comp.category)}/${escapeHtml(comp.id)}.dart">
            <span class="ide-tab-icon">${user ? '⚡' : '🔒'}</span>
            <span class="ide-tab-filename">${escapeHtml(comp.id)}.dart</span>
            <span class="ide-tab-badge">${user ? 'Unlocked' : 'Protected'}</span>
          </div>
          ${statusToast ? `<span class="ide-file-meta-pill" role="status" style="color:var(--accent-primary);">${escapeHtml(statusToast)}</span>` : ''}
        </div>

        <div class="ide-tabs-right">
          <button id="code-dartpad-btn" class="ide-tool-btn" title="Open runnable Flutter code in DartPad" aria-label="Run in DartPad">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
            <span class="btn-label-long">Run in DartPad</span>
            <span class="btn-label-short">DartPad</span>
          </button>

          <button id="code-download-btn" class="ide-tool-btn" title="Download Flutter .dart file" aria-label="Download .dart File">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            <span class="btn-download-label btn-label-long">Download .dart</span>
            <span class="btn-download-label btn-label-short">Download</span>
          </button>

          <button id="code-copy-btn" class="btn btn-primary ide-copy-btn" title="Copy Flutter Code to Clipboard" aria-label="Copy Flutter Code to Clipboard">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
            <span class="btn-copy-label">Copy Code</span>
          </button>

          <button id="code-close-btn" class="ide-back-btn" title="Scroll back up to Live Preview" aria-label="Back to Preview">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <line x1="12" y1="19" x2="12" y2="5"></line>
              <polyline points="5 12 12 5 19 12"></polyline>
            </svg>
            <span class="btn-label-long">Back to Preview</span>
            <span class="btn-label-short">Preview</span>
          </button>
        </div>
      </div>

      <div class="ide-breadcrumbs-bar">
        <div class="ide-path-breadcrumbs" title="dartnova > lib > widgets > ${escapeHtml(comp.category)} > ${escapeHtml(comp.id)}.dart">
          <span class="path-root">dartnova</span>
          <span class="path-sep">›</span>
          <span class="path-folder">lib</span>
          <span class="path-sep">›</span>
          <span class="path-folder">widgets</span>
          <span class="path-sep">›</span>
          <span class="path-folder">${escapeHtml(comp.category)}</span>
          <span class="path-sep">›</span>
          <span class="path-file">${escapeHtml(comp.id)}.dart</span>
        </div>

        <div class="ide-sub-controls">
          <div class="ide-mode-segmented-control" role="tablist" aria-label="Code mode selector">
            <button class="ide-segment-btn ${codeTab === 'usage' ? 'active' : ''}" data-tab="usage" role="tab" aria-selected="${codeTab === 'usage'}">
              <span>Widget Usage</span>
            </button>
            <button class="ide-segment-btn ${codeTab === 'full' ? 'active' : ''}" data-tab="full" role="tab" aria-selected="${codeTab === 'full'}">
              <span>Complete Implementation</span>
            </button>
            <button class="ide-segment-btn ${codeTab === 'params' ? 'active' : ''}" data-tab="params" role="tab" aria-selected="${codeTab === 'params'}">
              <span>Parameters &amp; API</span>
            </button>
          </div>

          <div class="ide-file-meta-pill">
            <span>${codeTab === 'params' ? 'API Reference' : user ? `${lines.length} lines` : 'Sign in required'}</span>
          </div>
        </div>
      </div>

      <div class="ide-editor-body">${editorBodyHtml}</div>

      <div class="ide-status-bar">
        <div class="ide-status-left">
          <span class="ide-status-item"><span>main</span></span>
          <span class="ide-status-item">${user ? 'Authenticated Session' : 'Guest Preview Mode'}</span>
        </div>
        <div class="ide-status-right">
          <span class="ide-status-item">${codeTab === 'params' ? 'API Documentation' : user ? `Ln ${lines.length}, Col 1` : 'Locked'}</span>
          <span class="ide-status-item">UTF-8</span>
          <span class="ide-status-item ide-status-lang">Dart</span>
        </div>
      </div>
    `;

    // Bind mode tabs
    codePanelEl.querySelectorAll('.ide-segment-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        store.setState({ codeTab: btn.getAttribute('data-tab') });
      });
    });

    // Gate CTA buttons
    codePanelEl.querySelector('#gate-signin-btn')?.addEventListener('click', () => {
      sound.playClick();
      requireAuthOrPrompt(store, {
        componentId: comp.id,
        action: 'view-code',
        codeTab,
        mode: 'login',
        message: 'Sign in to unlock the code and start building.'
      });
    });

    codePanelEl.querySelector('#gate-register-btn')?.addEventListener('click', () => {
      sound.playClick();
      requireAuthOrPrompt(store, {
        componentId: comp.id,
        action: 'view-code',
        codeTab,
        mode: 'register',
        message: 'Sign in to unlock the code and start building.'
      });
    });

    codePanelEl.querySelector('#code-retry-btn')?.addEventListener('click', () => {
      sound.playClick();
      codeError = null;
      ensureCodeLoaded(comp, props, propsKey);
    });

    codePanelEl.querySelector('#code-close-btn')?.addEventListener('click', () => {
      sound.playClick();
      store.setState({ mobileTab: 'preview' });
      document.querySelector('.playground-workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Protected Action: Run in DartPad
    codePanelEl.querySelector('#code-dartpad-btn')?.addEventListener('click', async () => {
      if (!requireAuthOrPrompt(store, {
        componentId: comp.id,
        action: 'dartpad',
        codeTab: 'full',
        message: 'Sign in to unlock the code and start building.'
      })) {
        return;
      }
      sound.playPop();
      const data = await ensureCodeLoaded(comp, props, propsKey);
      if (!data) return;
      const res = await openCodeInDartPad(data.standaloneApp);
      setToast(res.copied && res.opened ? 'Copied & opened DartPad!' : res.copied ? 'Copied! Allow popups for DartPad.' : 'Unable to open DartPad.');
    });

    // Protected Action: Download .dart
    codePanelEl.querySelector('#code-download-btn')?.addEventListener('click', async () => {
      if (!requireAuthOrPrompt(store, {
        componentId: comp.id,
        action: 'download-code',
        codeTab: 'full',
        message: 'Sign in to unlock the code and start building.'
      })) {
        return;
      }
      sound.playPop();
      const dl = await downloadProtectedComponentCode(comp.id, props, deps);
      if (!dl.ok) {
        if (dl.status === 401) store.setState({ user: null });
        setToast(dl.error || 'Download failed.');
        return;
      }
      setToast(`Downloaded ${dl.fileName}`);
    });

    // Protected Action: Copy Code
    codePanelEl.querySelector('#code-copy-btn')?.addEventListener('click', async () => {
      if (!requireAuthOrPrompt(store, {
        componentId: comp.id,
        action: 'copy-code',
        codeTab: codeTab === 'params' ? 'usage' : codeTab,
        message: 'Sign in to unlock the code and start building.'
      })) {
        return;
      }
      sound.playPop();
      const data = await ensureCodeLoaded(comp, props, propsKey);
      if (!data) return;
      const textToCopy = codeTab === 'full' ? data.standaloneApp : data.usageSnippet;
      const success = await copyToClipboard(textToCopy);
      setToast(success ? 'Copied Flutter code!' : 'Clipboard unavailable.');
    });
  };

  render();

  const unsubscribe = store.subscribe((state, prev) => {
    if (
      state.selectedComponentId !== prev?.selectedComponentId ||
      state.codeTab !== prev?.codeTab ||
      state.codeViewerLayout !== prev?.codeViewerLayout ||
      state.codeViewerOpen !== prev?.codeViewerOpen ||
      state.playgroundMode !== prev?.playgroundMode ||
      state.user !== prev?.user ||
      JSON.stringify(state.componentProps) !== JSON.stringify(prev?.componentProps)
    ) {
      if (state.selectedComponentId !== prev?.selectedComponentId || state.user !== prev?.user) {
        codeError = null;
      }
      render();
    }
  });

  const executePendingAction = async (pending) => {
    if (!pending?.componentId) return;
    const comp = getComponentById(pending.componentId);
    const { merged, key } = getPropsKey(comp, store.getState().componentProps);
    const data = await ensureCodeLoaded(comp, merged, key);
    if (!data) return;

    if (pending.action === 'copy-code') {
      const targetText = pending.codeTab === 'full' ? data.standaloneApp : data.usageSnippet;
      const copied = await copyToClipboard(targetText);
      setToast(copied ? 'Unlocked & copied Flutter code!' : 'Code unlocked — click Copy Code.');
    } else if (pending.action === 'download-code') {
      const dl = await downloadProtectedComponentCode(comp.id, merged, deps);
      setToast(dl.ok ? `Unlocked & downloaded ${dl.fileName}` : 'Code unlocked — click Download.');
    } else if (pending.action === 'dartpad') {
      const res = await openCodeInDartPad(data.standaloneApp);
      setToast(res.copied ? 'Unlocked & copied for DartPad!' : 'Code unlocked!');
    } else {
      setToast('Flutter code unlocked!');
    }
  };

  return {
    executePendingAction,
    destroy: () => {
      clearTimeout(toastTimer);
      unsubscribe();
    }
  };
}
