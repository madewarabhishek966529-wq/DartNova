/**
 * Playground Sidebar Navigation
 * Persistent search/filter shell with debounced filtering and delegated list clicks
 */

import { CATEGORIES, COMPONENTS } from '../registry/components.js';
import { toggleFavorite } from '../utils/favorites.js';
import { sound } from '../utils/audio.js';
import { escapeHtml } from '../utils/security.js';

export function setupNavigation(sidebarEl, store) {
  if (!sidebarEl) return () => {};

  const initial = store.getState();

  // Render persistent shell ONCE so search input never loses focus during typing
  sidebarEl.innerHTML = `
    <div class="sidebar-search-box">
      <div class="search-input-wrapper">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input 
          type="text" 
          id="component-search" 
          class="search-input" 
          placeholder="Search ${COMPONENTS.length} animations... (/)" 
          aria-label="Search animations in catalog"
          value="${escapeHtml(initial.searchQuery || '')}"
          autocomplete="off"
          spellcheck="false"
        />
        <button id="search-clear-btn" class="search-clear-btn" aria-label="Clear search">✕</button>
      </div>

      <div class="sidebar-filter-dock">
        <div class="filter-row">
          <select id="sidebar-category-select" class="sidebar-select" title="Filter by Category" aria-label="Filter by Category">
            ${CATEGORIES.map(cat => `
              <option value="${escapeHtml(cat.id)}" ${initial.selectedCategory === cat.id ? 'selected' : ''}>
                ${cat.icon} ${escapeHtml(cat.name)}
              </option>
            `).join('')}
          </select>

          <select id="sidebar-sort-select" class="sidebar-select" title="Sort Order" aria-label="Sort Order">
            <option value="featured">Featured</option>
            <option value="alphabetical">A–Z Name</option>
            <option value="difficulty">Difficulty</option>
            <option value="favorites">Favorites</option>
          </select>
        </div>

        <div class="filter-pills-row">
          <button class="nav-scope-btn" id="sidebar-all-filter-btn" data-status="all" aria-label="All animations">
            All (${COMPONENTS.length})
          </button>
          <button class="nav-scope-btn fav-btn" id="sidebar-fav-filter-btn" title="Show Favorites Only" aria-label="Favorites filter">
            ♥ Favorites (0)
          </button>
        </div>
      </div>
    </div>

    <div class="sidebar-nav-scroll"></div>
  `;

  const searchInput = sidebarEl.querySelector('#component-search');
  const clearBtn = sidebarEl.querySelector('#search-clear-btn');
  const categorySelect = sidebarEl.querySelector('#sidebar-category-select');
  const sortSelect = sidebarEl.querySelector('#sidebar-sort-select');
  const allFilterBtn = sidebarEl.querySelector('#sidebar-all-filter-btn');
  const favFilterBtn = sidebarEl.querySelector('#sidebar-fav-filter-btn');
  const listContainer = sidebarEl.querySelector('.sidebar-nav-scroll');

  const syncShellControls = (state) => {
    if (searchInput && document.activeElement !== searchInput) {
      searchInput.value = state.searchQuery || '';
    }
    if (categorySelect) {
      categorySelect.value = state.selectedCategory || 'all';
    }
    if (sortSelect) {
      sortSelect.value = state.sortBy || 'featured';
    }
    if (allFilterBtn) {
      allFilterBtn.classList.toggle('active', !state.favoritesOnly);
    }
    if (favFilterBtn) {
      const favCount = (state.favorites || []).length;
      favFilterBtn.classList.toggle('active', !!state.favoritesOnly);
      favFilterBtn.textContent = `♥ Favorites (${favCount})`;
    }
  };

  const renderList = () => {
    const prevScrollTop = listContainer.scrollTop;
    const state = store.getState();
    const {
      searchQuery = '',
      selectedCategory = 'all',
      selectedComponentId,
      filterStatus = 'all',
      sortBy = 'featured',
      favoritesOnly = false,
      favorites = []
    } = state;

    syncShellControls(state);

    const query = searchQuery.toLowerCase().trim();
    const favSet = new Set(favorites);

    const filtered = COMPONENTS.filter(comp => {
      const matchesCategory = selectedCategory === 'all' || comp.category === selectedCategory;
      const matchesStatus = filterStatus === 'all' ||
        (filterStatus === 'complete' && comp.status === 'complete') ||
        (filterStatus === 'planned' && comp.status === 'planned');
      const matchesFav = !favoritesOnly || favSet.has(comp.id);
      const matchesQuery = !query ||
        comp.name.toLowerCase().includes(query) ||
        comp.description.toLowerCase().includes(query) ||
        comp.category.toLowerCase().includes(query) ||
        (comp.tags && comp.tags.some(t => t.toLowerCase().includes(query))) ||
        comp.badge.toLowerCase().includes(query);

      return matchesCategory && matchesStatus && matchesFav && matchesQuery;
    });

    if (sortBy === 'alphabetical') {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'difficulty') {
      const order = { beginner: 1, intermediate: 2, advanced: 3 };
      filtered.sort((a, b) => (order[a.difficulty] || 2) - (order[b.difficulty] || 2));
    } else if (sortBy === 'favorites') {
      filtered.sort((a, b) => {
        const aFav = favSet.has(a.id) ? -1 : 1;
        const bFav = favSet.has(b.id) ? -1 : 1;
        return aFav - bFav;
      });
    }

    // Group in a single O(n) pass instead of 18x O(n) scans
    const grouped = new Map();
    for (const comp of filtered) {
      let arr = grouped.get(comp.category);
      if (!arr) {
        arr = [];
        grouped.set(comp.category, arr);
      }
      arr.push(comp);
    }

    if (filtered.length === 0) {
      listContainer.innerHTML = `
        <div style="padding: 2.5rem 1rem; text-align: center; color: var(--text-muted); font-size: 13px;">
          <p style="margin: 0 0 6px; color: var(--text-secondary); font-weight: 600;">No matching components found</p>
          <p style="margin: 0; font-size: 11px;">Try clearing filters or adjusting your search term.</p>
          <button id="sidebar-clear-filters-btn" class="btn btn-secondary" style="margin-top: 12px; font-size: 11px; padding: 6px 12px;">
            Reset All Filters
          </button>
        </div>
      `;
      return;
    }

    listContainer.innerHTML = CATEGORIES.filter(cat => cat.id !== 'all').map(cat => {
      const catComps = grouped.get(cat.id);
      if (!catComps || catComps.length === 0) return '';

      return `
        <div class="sidebar-category-group">
          <div class="category-group-header">
            <span class="cat-title-text">${escapeHtml(cat.name)}</span>
            <span class="cat-count-badge">${catComps.length}</span>
          </div>
          <ul class="component-nav-list">
            ${catComps.map(comp => {
              const isFav = favSet.has(comp.id);
              return `
                <li>
                  <div class="component-nav-row ${comp.id === selectedComponentId ? 'active' : ''}">
                    <button class="component-nav-item" data-id="${escapeHtml(comp.id)}">
                      <span class="comp-nav-name">${escapeHtml(comp.name)}</span>
                    </button>
                    <button 
                      class="comp-fav-btn ${isFav ? 'is-fav' : ''}" 
                      data-fav-id="${escapeHtml(comp.id)}" 
                      title="${isFav ? 'Remove from favorites' : 'Add to favorites'}"
                      aria-label="Favorite ${escapeHtml(comp.name)}"
                    >
                      ${isFav ? '♥' : '♡'}
                    </button>
                  </div>
                </li>
              `;
            }).join('')}
          </ul>
        </div>
      `;
    }).join('');

    if (prevScrollTop) {
      listContainer.scrollTop = prevScrollTop;
    }
  };

  // Debounced search input (preserves focus and avoids 468-row churn per keystroke)
  let searchDebounce = null;
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const nextVal = e.target.value;
      clearTimeout(searchDebounce);
      searchDebounce = setTimeout(() => {
        store.setState({ searchQuery: nextVal });
      }, 80);
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      clearTimeout(searchDebounce);
      sound.playClick();
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      store.setState({ searchQuery: '' });
    });
  }

  if (categorySelect) {
    categorySelect.addEventListener('change', (e) => {
      sound.playClick();
      store.setState({ selectedCategory: e.target.value });
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      sound.playClick();
      store.setState({ sortBy: e.target.value });
    });
  }

  if (allFilterBtn) {
    allFilterBtn.addEventListener('click', () => {
      sound.playClick();
      store.setState({ filterStatus: 'all', favoritesOnly: false });
    });
  }

  if (favFilterBtn) {
    favFilterBtn.addEventListener('click', () => {
      sound.playClick();
      store.setState({ favoritesOnly: !store.getState().favoritesOnly });
    });
  }

  // Single delegated click listener for all 468 rows + reset button
  listContainer.addEventListener('click', (e) => {
    const resetBtn = e.target.closest('#sidebar-clear-filters-btn');
    if (resetBtn) {
      clearTimeout(searchDebounce);
      sound.playClick();
      if (searchInput) searchInput.value = '';
      store.setState({
        searchQuery: '',
        selectedCategory: 'all',
        filterStatus: 'all',
        favoritesOnly: false
      });
      return;
    }

    const favBtn = e.target.closest('.comp-fav-btn');
    if (favBtn) {
      e.stopPropagation();
      sound.playPop();
      toggleFavorite(favBtn.getAttribute('data-fav-id'));
      return;
    }

    const navItem = e.target.closest('.component-nav-item');
    if (navItem) {
      sound.playClick();
      const id = navItem.getAttribute('data-id');
      const comp = COMPONENTS.find(c => c.id === id);
      if (comp) {
        store.setState({
          selectedComponentId: id,
          componentProps: { ...comp.defaultProps },
          sidebarOpen: false,
          playgroundMode: 'inspector',
          mobileTab: 'preview'
        });
        window.location.hash = `playground/${id}`;
      }
    }
  });

  renderList();

  const unsubscribe = store.subscribe((state, prev) => {
    if (
      state.searchQuery !== prev?.searchQuery ||
      state.selectedCategory !== prev?.selectedCategory ||
      state.selectedComponentId !== prev?.selectedComponentId ||
      state.filterStatus !== prev?.filterStatus ||
      state.sortBy !== prev?.sortBy ||
      state.favoritesOnly !== prev?.favoritesOnly ||
      state.favorites !== prev?.favorites
    ) {
      renderList();
    }
  });

  return () => {
    clearTimeout(searchDebounce);
    unsubscribe();
  };
}
