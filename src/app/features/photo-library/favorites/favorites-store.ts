import { Injectable, computed, inject, signal } from '@angular/core';
import { Photo, createPhoto, isStoredPhoto, toStoredPhoto } from '../photo';
import { BROWSER_STORAGE } from './storage';

export const FAVORITES_STORAGE_KEY = 'photo-gallery.favorites';

@Injectable({ providedIn: 'root' })
export class FavoritesStore {
  readonly #storage = inject(BROWSER_STORAGE);
  readonly #photos = signal<readonly Photo[]>(this.#read());

  readonly photos = this.#photos.asReadonly();
  readonly count = computed(() => this.#photos().length);
  readonly isEmpty = computed(() => this.#photos().length === 0);
  readonly favoriteIds = computed(() => new Set(this.#photos().map(({ id }) => id)));

  isFavorite(id: string): boolean {
    return this.favoriteIds().has(id);
  }

  add(photo: Photo): void {
    if (!this.isFavorite(photo.id)) {
      this.#commit([...this.#photos(), photo]);
    }
  }

  remove(id: string): void {
    if (this.isFavorite(id)) {
      this.#commit(this.#photos().filter((photo) => photo.id !== id));
    }
  }

  #commit(photos: readonly Photo[]): void {
    this.#photos.set(photos);
    try {
      this.#storage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(photos.map(toStoredPhoto)));
    } catch {
      // The in-memory library remains usable if persistence is unavailable.
    }
  }

  #read(): readonly Photo[] {
    try {
      const raw = this.#storage.getItem(FAVORITES_STORAGE_KEY);
      if (!raw) {
        return [];
      }

      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed.filter(isStoredPhoto).map(({ id }) => createPhoto(id));
    } catch {
      return [];
    }
  }
}
