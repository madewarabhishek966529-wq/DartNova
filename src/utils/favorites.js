/**
 * DartNova Favorites System
 * Manages locally stored user favorites in localStorage with reactive listeners
 * and server-proxied cloud sync via /api/user/favorites (zero frontend Supabase keys).
 */

const STORAGE_KEY = 'dartnova_favorites';
const listeners = new Set();

let activeUser = null;
let activeFetch = null;

export function getFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
  } catch (err) {
    console.error('Failed to read favorites from localStorage:', err);
    return [];
  }
}

function saveLocalFavorites(favs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favs));
  } catch (err) {
    console.error('Failed to update favorites in localStorage:', err);
  }
}

export function isFavorite(id) {
  if (!id || typeof id !== 'string') return false;
  return getFavorites().includes(id);
}

/**
 * Sync local favorites with server-proxied /api/user/favorites (RLS-protected on server).
 */
export async function syncFavoritesWithServer(user, fetchImpl = fetch) {
  activeUser = user || null;
  activeFetch = typeof fetchImpl === 'function' ? fetchImpl : null;

  if (!activeUser || !activeFetch) {
    return getFavorites();
  }

  try {
    const res = await activeFetch('/api/user/favorites', { credentials: 'same-origin' });
    if (!res.ok) return getFavorites();
    const data = await res.json().catch(() => ({}));
    const remoteIds = Array.isArray(data.favorites) ? data.favorites : [];
    const localIds = getFavorites();
    const merged = Array.from(new Set([...remoteIds, ...localIds]));

    const missingRemote = localIds.filter((id) => !remoteIds.includes(id));
    if (missingRemote.length > 0) {
      await activeFetch('/api/user/favorites', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ componentIds: missingRemote })
      }).catch(() => {});
    }

    saveLocalFavorites(merged);
    notify(merged);
    return merged;
  } catch (_) {
    return getFavorites();
  }
}

// Backwards-compatible alias
export const syncFavoritesWithSupabase = syncFavoritesWithServer;

export function toggleFavorite(id) {
  if (!id || typeof id !== 'string') return false;
  try {
    const favs = getFavorites();
    const index = favs.indexOf(id);
    let isNowFav = false;

    if (index >= 0) {
      favs.splice(index, 1);
      isNowFav = false;
    } else {
      favs.push(id);
      isNowFav = true;
    }

    saveLocalFavorites(favs);
    notify(favs);

    // Mirror to server asynchronously when authenticated
    if (activeUser && activeFetch) {
      const op = isNowFav
        ? activeFetch('/api/user/favorites', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ componentId: id })
          })
        : activeFetch(`/api/user/favorites/${encodeURIComponent(id)}`, {
            method: 'DELETE',
            credentials: 'same-origin'
          });
      Promise.resolve(op).catch(() => {});
    }

    return isNowFav;
  } catch (err) {
    console.error('Failed to update favorites in localStorage:', err);
    return false;
  }
}

export function subscribeFavorites(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function notify(favs) {
  for (const listener of listeners) {
    try {
      listener(favs);
    } catch (err) {
      console.error('Favorites listener error:', err);
    }
  }
}
