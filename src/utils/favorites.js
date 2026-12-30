/**
 * DartNova Favorites System
 * Manages locally stored user favorites in localStorage with reactive listeners
 */

const STORAGE_KEY = 'dartnova_favorites';
const listeners = new Set();

let activeClient = null;
let activeUser = null;
let cloudSyncAvailable = true;

export function getFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(item => typeof item === 'string') : [];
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
  const favs = getFavorites();
  return favs.includes(id);
}

/**
 * Sync local favorites with Supabase `user_favorites` table (RLS-protected).
 * Gracefully degrades to localStorage if table does not exist yet or user signs out.
 */
export async function syncFavoritesWithSupabase(user, client) {
  activeUser = user || null;
  activeClient = client || null;

  if (!activeUser || !activeClient || !cloudSyncAvailable) {
    return getFavorites();
  }

  try {
    const { data, error } = await activeClient
      .from('user_favorites')
      .select('component_id')
      .eq('user_id', activeUser.id);

    if (error) {
      if (error.code === '42P01' || error.code === 'PGRST205') {
        cloudSyncAvailable = false;
      }
      return getFavorites();
    }

    const remoteIds = (data || []).map(row => row.component_id).filter(Boolean);
    const localIds = getFavorites();
    const merged = Array.from(new Set([...remoteIds, ...localIds]));

    const missingRemote = localIds.filter(id => !remoteIds.includes(id));
    if (missingRemote.length > 0) {
      await activeClient.from('user_favorites').upsert(
        missingRemote.map(component_id => ({ user_id: activeUser.id, component_id })),
        { onConflict: 'user_id,component_id' }
      );
    }

    saveLocalFavorites(merged);
    notify(merged);
    return merged;
  } catch (_) {
    return getFavorites();
  }
}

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

    // Mirror to Supabase asynchronously when authenticated (optimistic UI with safe fallback)
    if (activeUser && activeClient && cloudSyncAvailable) {
      const op = isNowFav
        ? activeClient.from('user_favorites').upsert(
            { user_id: activeUser.id, component_id: id },
            { onConflict: 'user_id,component_id' }
          )
        : activeClient
            .from('user_favorites')
            .delete()
            .eq('user_id', activeUser.id)
            .eq('component_id', id);

      Promise.resolve(op).then(({ error }) => {
        if (error && (error.code === '42P01' || error.code === 'PGRST205')) {
          cloudSyncAvailable = false;
        }
      }).catch(() => {});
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
