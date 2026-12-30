import { getComponentById, COMPONENTS, CATEGORIES } from '../registry/components.js';
import { sound } from '../utils/audio.js';
import { isFavorite, toggleFavorite } from '../utils/favorites.js';
import { escapeHtml } from '../utils/security.js';
import { requireAuthOrPrompt } from '../utils/auth.js';
import { setupControls } from './controls.js';

export function setupPreview(workspaceEl, store) {
  if (!workspaceEl) return { restartCurrent: () => {}, destroy: () => {} };

  let activeComponentInstance = null;
  let activeControlsCleanup = null;
  let galleryObserver = null;
  const activeGalleryInstances = new Map();

  const cleanupActiveComponent = () => {
    if (activeComponentInstance?.destroy) {
      try {
        activeComponentInstance.destroy();
      } catch (err) {
        console.warn('Preview component destroy warning:', err);
      }
    }
    activeComponentInstance = null;
  };

  const cleanupControls = () => {
    if (typeof activeControlsCleanup === 'function') {
      activeControlsCleanup();
    }
    activeControlsCleanup = null;
  };

  const cleanupGallery = () => {
    if (galleryObserver) {
      galleryObserver.disconnect();
      galleryObserver = null;
    }
    for (const [id, inst] of activeGalleryInstances.entries()) {
      if (inst && typeof inst.destroy === 'function') {
        try { inst.destroy(); } catch (err) {
          console.warn('Gallery component destroy warning:', id, err);
        }
      }
    }
    activeGalleryInstances.clear();
  };

  const mountComponentSafely = (canvasContainer, comp, props) => {
    cleanupActiveComponent();
    if (!canvasContainer || !comp?.render) return;
    try {
      activeComponentInstance = comp.render(canvasContainer, props);
    } catch (err) {
      console.error('Preview component render failed:', comp.id, err);
      canvasContainer.innerHTML = `
        <div role="alert" style="padding:1.5rem; text-align:center; color:var(--text-secondary); font-size:13px;">
          <p style="color:var(--status-error); font-weight:600; margin-bottom:6px;">Preview unavailable</p>
          <p style="font-size:12px;">Unable to render <code>${escapeHtml(comp.name)}</code>. Try resetting properties or reloading.</p>
        </div>
      `;
    }
  };

  const renderModeSwitcherHtml = (activeMode) => `
    <div class="toolbar-btn-group" title="Presentation Mode" role="group" aria-label="Presentation mode">
      <button class="toolbar-tool-btn ${activeMode === 'inspector' ? 'active' : ''}" data-playground-mode="inspector" title="Focused Single Inspector">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
        </svg>
        <span>Inspector</span>
      </button>
      <button class="toolbar-tool-btn ${activeMode === 'gallery' ? 'active' : ''}" data-playground-mode="gallery" title="Visual Bento Grid Explorer">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="7" height="7" rx="1"></rect>
          <rect x="14" y="3" width="7" height="7" rx="1"></rect>
          <rect x="3" y="14" width="7" height="7" rx="1"></rect>
          <rect x="14" y="14" width="7" height="7" rx="1"></rect>
        </svg>
        <span>Gallery</span>
      </button>
    </div>
  `;

  const render = () => {
    const {
      currentView = 'landing',
      selectedComponentId,
      selectedCategory = 'all',
      searchQuery = '',
      filterStatus = 'all',
      favoritesOnly = false,
      previewMode = 'desktop',
      canvasBg = 'default',
      playgroundMode = 'inspector',
      componentProps = {},
      favorites = []
    } = store.getState();

    // Pause active loops/listeners when playground is hidden
    if (currentView !== 'playground') {
      cleanupActiveComponent();
      cleanupGallery();
      cleanupControls();
      return;
    }

    const safeCanvasBg = canvasBg === 'light' ? 'light' : 'default';

    // =========================================================================
    // MODE B: VISUAL GALLERY / BENTO GRID EXPLORER (LAZY-MOUNTED)
    // =========================================================================
    if (playgroundMode === 'gallery') {
      cleanupActiveComponent();
      cleanupControls();
      cleanupGallery();

      const query = searchQuery.toLowerCase().trim();
      const filtered = COMPONENTS.filter(comp => {
        const matchesCategory = selectedCategory === 'all' || comp.category === selectedCategory;
        const matchesStatus = filterStatus === 'all' ||
          (filterStatus === 'complete' && comp.status === 'complete') ||
          (filterStatus === 'planned' && comp.status === 'planned');
        const matchesFav = !favoritesOnly || favorites.includes(comp.id);
        const matchesQuery = !query ||
          comp.name.toLowerCase().includes(query) ||
          comp.description.toLowerCase().includes(query) ||
          comp.category.toLowerCase().includes(query);
        return matchesCategory && matchesStatus && matchesFav && matchesQuery;
      });

      const currentCatObj = CATEGORIES.find(c => c.id === selectedCategory) || { name: 'All Categories', icon: '' };
      const compMap = new Map(filtered.map(c => [c.id, c]));

      workspaceEl.innerHTML = `
        <div class="playground-gallery-container">
          <div class="gallery-header-row">
            <div class="gallery-title-wrap">
              <div class="gallery-title">
                <span>${escapeHtml(currentCatObj.name)}</span>
                <span class="gallery-count-badge">${filtered.length} animations</span>
              </div>
              <p class="gallery-subtitle">
                Select any card to customize parameters and inspect its Flutter Dart code.
              </p>
            </div>

            <div class="gallery-toolbar">
              ${renderModeSwitcherHtml('gallery')}
            </div>
          </div>

          <div class="playground-gallery-grid">
            ${filtered.map(comp => {
              const isFav = favorites.includes(comp.id) || isFavorite(comp.id);
              return `
                <div class="gallery-card" data-comp-id="${escapeHtml(comp.id)}">
                  <div class="gallery-card-header">
                    <span class="gallery-card-title">${escapeHtml(comp.name)}</span>
                    <button class="comp-fav-btn ${isFav ? 'is-fav' : ''}" data-fav-id="${escapeHtml(comp.id)}" title="${isFav ? 'Remove from favorites' : 'Add to favorites'}" aria-label="Favorite ${escapeHtml(comp.name)}">
                      <span>${isFav ? '♥' : '♡'}</span>
                    </button>
                  </div>

                  <div class="gallery-card-preview" data-preview-id="${escapeHtml(comp.id)}"></div>

                  <div class="gallery-card-footer">
                    <span class="gallery-card-category">${escapeHtml(comp.category)}</span>
                    <button class="btn btn-primary btn-sm gallery-inspect-btn" data-id="${escapeHtml(comp.id)}">
                      <span>Get Code</span>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="9 18 15 12 9 6"></polyline>
                      </svg>
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;

      const mountGalleryCard = (box) => {
        const id = box.getAttribute('data-preview-id');
        if (!id || activeGalleryInstances.has(id)) return;
        const comp = compMap.get(id);
        if (!comp?.render) return;
        try {
          const inst = comp.render(box, { ...comp.defaultProps });
          activeGalleryInstances.set(id, inst);
        } catch (e) {
          console.warn('Gallery card mount warning:', id, e);
        }
      };

      const unmountGalleryCard = (box) => {
        const id = box.getAttribute('data-preview-id');
        if (!id || !activeGalleryInstances.has(id)) return;
        const inst = activeGalleryInstances.get(id);
        if (inst && typeof inst.destroy === 'function') {
          try { inst.destroy(); } catch (_) {}
        }
        activeGalleryInstances.delete(id);
        box.innerHTML = '';
      };

      const previewBoxes = workspaceEl.querySelectorAll('.gallery-card-preview');
      if (typeof IntersectionObserver !== 'undefined') {
        galleryObserver = new IntersectionObserver((entries) => {
          for (const entry of entries) {
            const cardEl = entry.target.closest('.gallery-card');
            if (entry.isIntersecting) {
              cardEl?.classList.remove('dn-offscreen');
              mountGalleryCard(entry.target);
            } else {
              cardEl?.classList.add('dn-offscreen');
              unmountGalleryCard(entry.target);
            }
          }
        }, { rootMargin: '240px 0px' });
        previewBoxes.forEach(box => galleryObserver.observe(box));
      } else {
        // Fallback for non-browser test DOMs: cap initial synchronous mount
        Array.from(previewBoxes).slice(0, 24).forEach(mountGalleryCard);
      }

      const openInInspector = (id, openCode = false) => {
        const comp = compMap.get(id) || getComponentById(id);
        if (!comp) return;
        sound.playClick();
        if (openCode && !requireAuthOrPrompt(store, {
          componentId: comp.id,
          action: 'view-code',
          codeTab: 'usage',
          message: 'Sign in to unlock the code and start building.'
        })) {
          return;
        }
        store.setState({
          selectedComponentId: comp.id,
          componentProps: { ...comp.defaultProps },
          playgroundMode: 'inspector',
          codeViewerOpen: openCode,
          mobileTab: openCode ? 'code' : 'preview'
        });
        window.location.hash = `playground/${comp.id}`;
        if (openCode) {
          setTimeout(() => {
            const codePanel = document.querySelector('.playground-code-panel');
            if (codePanel) codePanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 80);
        }
      };

      workspaceEl.querySelectorAll('[data-playground-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          sound.playClick();
          store.setState({ playgroundMode: btn.getAttribute('data-playground-mode') });
        });
      });

      const gridEl = workspaceEl.querySelector('.playground-gallery-grid');
      if (gridEl) {
        gridEl.addEventListener('click', (e) => {
          const favBtn = e.target.closest('[data-fav-id]');
          if (favBtn) {
            e.stopPropagation();
            sound.playPop();
            toggleFavorite(favBtn.getAttribute('data-fav-id'));
            return;
          }
          const inspectBtn = e.target.closest('.gallery-inspect-btn');
          if (inspectBtn) {
            e.stopPropagation();
            openInInspector(inspectBtn.getAttribute('data-id'), true);
            return;
          }
          const card = e.target.closest('.gallery-card');
          if (card) {
            openInInspector(card.getAttribute('data-comp-id'), false);
          }
        });
      }

      return;
    }

    // =========================================================================
    // MODE A: FOCUSED SINGLE INSPECTOR & LIVE PREVIEW (DEFAULT)
    // =========================================================================
    cleanupGallery();
    cleanupControls();
    const comp = getComponentById(selectedComponentId);
    const props = { ...comp.defaultProps, ...componentProps };
    const isFav = favorites.includes(comp.id) || isFavorite(comp.id);

    workspaceEl.innerHTML = `
      <div class="workspace-header">
        <div class="workspace-header-top">
          <div class="workspace-header-info">
            <div class="workspace-header-title-row">
              <h2 class="workspace-title">${escapeHtml(comp.name)}</h2>
              <span class="badge workspace-cat-badge">${escapeHtml(comp.category)}</span>
            </div>
            <p class="workspace-description">${escapeHtml(comp.description)}</p>
          </div>

          <button id="workspace-fav-btn" class="workspace-fav-btn ${isFav ? 'is-fav' : ''}" title="${isFav ? 'Remove from favorites' : 'Add to favorites'}" aria-label="Toggle favorite">
            <span>${isFav ? '♥ Favorited' : '♡ Favorite'}</span>
          </button>
        </div>

        <div class="workspace-toolbar">
          <div class="toolbar-cluster">
            ${renderModeSwitcherHtml('inspector')}

            <!-- Viewport Mode (desktop / tablet screens) -->
            <div class="toolbar-btn-group toolbar-viewport-group" title="Preview Viewport Frame" role="group" aria-label="Viewport size">
              <button class="toolbar-tool-btn ${previewMode === 'desktop' ? 'active' : ''}" data-mode="desktop" aria-label="Fluid viewport">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="2" y="3" width="20" height="14" rx="2"></rect>
                  <line x1="8" y1="21" x2="16" y2="21"></line>
                  <line x1="12" y1="17" x2="12" y2="21"></line>
                </svg>
                <span>Fluid</span>
              </button>
              <button class="toolbar-tool-btn ${previewMode === 'tablet' ? 'active' : ''}" data-mode="tablet" aria-label="Tablet viewport">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="4" y="2" width="16" height="20" rx="2"></rect>
                  <line x1="12" y1="18" x2="12.01" y2="18"></line>
                </svg>
                <span>Tablet</span>
              </button>
              <button class="toolbar-tool-btn ${previewMode === 'mobile' ? 'active' : ''}" data-mode="mobile" aria-label="Phone viewport">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="5" y="2" width="14" height="20" rx="2"></rect>
                  <line x1="12" y1="18" x2="12.01" y2="18"></line>
                </svg>
                <span>Phone</span>
              </button>
            </div>

            <!-- Canvas Background Surface Toggle (Dark / Light) -->
            <div class="toolbar-btn-group" title="Canvas Background Surface" role="group" aria-label="Canvas surface">
              <button class="toolbar-tool-btn ${safeCanvasBg === 'default' ? 'active' : ''}" data-bg="default" title="Dark Canvas" aria-label="Dark canvas">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                </svg>
                <span>Dark</span>
              </button>
              <button class="toolbar-tool-btn ${safeCanvasBg === 'light' ? 'active' : ''}" data-bg="light" title="Light Canvas" aria-label="Light canvas">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="5"></circle>
                  <line x1="12" y1="1" x2="12" y2="3"></line>
                  <line x1="12" y1="21" x2="12" y2="23"></line>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                  <line x1="1" y1="12" x2="3" y2="12"></line>
                  <line x1="21" y1="12" x2="23" y2="12"></line>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                </svg>
                <span>Light</span>
              </button>
            </div>
          </div>

          <div class="toolbar-actions">
            <!-- Replay Animation Button -->
            <button id="toolbar-replay-btn" class="btn btn-secondary toolbar-action-btn" title="Replay Animation (R)" aria-label="Replay Animation">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="23 4 23 10 17 10"></polyline>
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
              </svg>
              <span>Replay</span>
            </button>

            <!-- Reset Properties -->
            <button id="toolbar-reset-btn" class="btn btn-ghost toolbar-action-btn" title="Reset Animation Properties" aria-label="Reset Properties">
              <span>Reset</span>
            </button>

            <!-- Get Code Button (Protected Action) -->
            <button id="toolbar-view-code-btn" class="btn btn-primary toolbar-action-btn" title="Unlock and view Flutter source code" aria-label="Get Code">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="16 18 22 12 16 6"></polyline>
                <polyline points="8 6 2 12 8 18"></polyline>
              </svg>
              <span>Get Code</span>
            </button>
          </div>
        </div>
      </div>

      <div class="preview-canvas-wrapper canvas-bg-${safeCanvasBg}">
        <div class="preview-viewport-frame mode-${previewMode}">
          <div class="window-frame" style="width:100%; height:100%; display:flex; flex-direction:column;">
            <div class="window-titlebar">
              <div class="window-dots">
                <span class="window-dot close"></span>
                <span class="window-dot min"></span>
                <span class="window-dot max"></span>
              </div>
              <span class="window-title">${escapeHtml(comp.id)}.dart — Live Preview</span>
              <span class="window-fps-tag">60–120 FPS</span>
            </div>
            <div id="preview-canvas-container"></div>
          </div>
        </div>
      </div>

      <div id="controls-dock-mount"></div>

      <div class="workspace-scroll-hint" id="workspace-scroll-hint" role="button" tabindex="0" title="Scroll down to view Flutter source code & API">
        <span>Scroll down to see Flutter Code</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <polyline points="19 12 12 19 5 12"></polyline>
        </svg>
      </div>
    `;

    workspaceEl.querySelectorAll('[data-playground-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        store.setState({ playgroundMode: btn.getAttribute('data-playground-mode') });
      });
    });

    workspaceEl.querySelectorAll('[data-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        store.setState({ previewMode: btn.getAttribute('data-mode') });
      });
    });

    workspaceEl.querySelectorAll('[data-bg]').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        const bg = btn.getAttribute('data-bg') === 'light' ? 'light' : 'default';
        store.setState({ canvasBg: bg });
      });
    });

    const replayBtn = workspaceEl.querySelector('#toolbar-replay-btn');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        sound.playPop();
        if (activeComponentInstance?.restart) {
          try {
            activeComponentInstance.restart();
          } catch (err) {
            console.warn('Preview restart warning:', comp.id, err);
          }
        }
      });
    }

    const scrollToCode = () => {
      const codePanel = document.querySelector('.playground-code-panel');
      if (codePanel) {
        codePanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    const handleGetCodeAction = () => {
      sound.playClick();
      if (!requireAuthOrPrompt(store, {
        componentId: comp.id,
        action: 'view-code',
        codeTab: store.getState().codeTab === 'params' ? 'usage' : store.getState().codeTab,
        message: 'Sign in to unlock the code and start building.'
      })) {
        return;
      }
      store.setState({ codeViewerOpen: true, mobileTab: 'code' });
      scrollToCode();
    };

    const viewCodeBtn = workspaceEl.querySelector('#toolbar-view-code-btn');
    if (viewCodeBtn) {
      viewCodeBtn.addEventListener('click', handleGetCodeAction);
    }

    const scrollHint = workspaceEl.querySelector('#workspace-scroll-hint');
    if (scrollHint) {
      scrollHint.addEventListener('click', handleGetCodeAction);
      scrollHint.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleGetCodeAction();
        }
      });
    }

    const resetBtn = workspaceEl.querySelector('#toolbar-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        sound.playClick();
        store.setState({ componentProps: { ...comp.defaultProps } });
      });
    }

    const favBtn = workspaceEl.querySelector('#workspace-fav-btn');
    if (favBtn) {
      favBtn.addEventListener('click', () => {
        sound.playPop();
        toggleFavorite(comp.id);
      });
    }

    // Mount Component into #preview-canvas-container
    const canvasContainer = workspaceEl.querySelector('#preview-canvas-container');
    mountComponentSafely(canvasContainer, comp, props);

    // Mount Property Controls Dock with explicit unsubscribe lifecycle
    const controlsMount = workspaceEl.querySelector('#controls-dock-mount');
    if (controlsMount) {
      activeControlsCleanup = setupControls(controlsMount, store);
    }
  };

  render();

  const unsubscribe = store.subscribe((state, prev) => {
    if (
      state.currentView !== prev?.currentView ||
      state.selectedComponentId !== prev?.selectedComponentId ||
      state.favorites !== prev?.favorites ||
      state.playgroundMode !== prev?.playgroundMode ||
      (state.playgroundMode === 'gallery' && (
        state.selectedCategory !== prev?.selectedCategory ||
        state.searchQuery !== prev?.searchQuery ||
        state.filterStatus !== prev?.filterStatus ||
        state.favoritesOnly !== prev?.favoritesOnly
      ))
    ) {
      render();
    } else if (state.currentView !== 'playground') {
      return;
    } else if (state.previewMode !== prev?.previewMode) {
      const frame = workspaceEl.querySelector('.preview-viewport-frame');
      if (frame) {
        frame.className = `preview-viewport-frame mode-${state.previewMode}`;
        workspaceEl.querySelectorAll('[data-mode]').forEach(b => {
          b.classList.toggle('active', b.getAttribute('data-mode') === state.previewMode);
        });
      }
    } else if (state.canvasBg !== prev?.canvasBg) {
      const safeBg = state.canvasBg === 'light' ? 'light' : 'default';
      const canvasWrapper = workspaceEl.querySelector('.preview-canvas-wrapper');
      if (canvasWrapper) {
        canvasWrapper.className = `preview-canvas-wrapper canvas-bg-${safeBg}`;
        workspaceEl.querySelectorAll('[data-bg]').forEach(b => {
          b.classList.toggle('active', b.getAttribute('data-bg') === safeBg);
        });
      }
    } else if (JSON.stringify(state.componentProps) !== JSON.stringify(prev?.componentProps)) {
      const comp = getComponentById(state.selectedComponentId);
      const canvasContainer = workspaceEl.querySelector('#preview-canvas-container');
      const props = { ...comp.defaultProps, ...state.componentProps };
      mountComponentSafely(canvasContainer, comp, props);
    }
  });

  return {
    restartCurrent: () => {
      if (activeComponentInstance?.restart) {
        try {
          activeComponentInstance.restart();
        } catch (err) {
          console.warn('Preview restartCurrent warning:', err);
        }
      }
    },
    destroy: () => {
      unsubscribe();
      cleanupActiveComponent();
      cleanupGallery();
      cleanupControls();
    }
  };
}
