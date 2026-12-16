/**
 * Offline snapshot caching for places list in localStorage
 * Ensures recently viewed places remain accessible when signal is weak or offline.
 */

const OFFLINE_PLACES_KEY = 'pakjai_offline_places_v1';

export function saveOfflinePlacesSnapshot(places) {
  if (typeof window === 'undefined') return;
  try {
    const payload = {
      updatedAt: new Date().toISOString(),
      places,
    };
    window.localStorage.setItem(OFFLINE_PLACES_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadOfflinePlacesSnapshot() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(OFFLINE_PLACES_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.places)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}
