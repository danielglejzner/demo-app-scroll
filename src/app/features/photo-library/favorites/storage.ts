import { InjectionToken } from '@angular/core';

const STORAGE_PROBE_KEY = 'photo-gallery.storage-probe';

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function createMemoryStorage(): KeyValueStorage {
  const entries = new Map<string, string>();
  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => void entries.set(key, value),
    removeItem: (key) => void entries.delete(key),
  };
}

export function resolveBrowserStorage(): KeyValueStorage {
  try {
    if (typeof localStorage === 'undefined') {
      return createMemoryStorage();
    }
    localStorage.setItem(STORAGE_PROBE_KEY, STORAGE_PROBE_KEY);
    localStorage.removeItem(STORAGE_PROBE_KEY);
    return localStorage;
  } catch {
    return createMemoryStorage();
  }
}

export const BROWSER_STORAGE = new InjectionToken<KeyValueStorage>('BROWSER_STORAGE', {
  providedIn: 'root',
  factory: resolveBrowserStorage,
});
