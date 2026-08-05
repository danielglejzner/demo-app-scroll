import { Injectable, inject, signal } from '@angular/core';
import { Photo } from '../photo';
import { PhotoFeedSource } from './photo-feed-source';

@Injectable({ providedIn: 'root' })
export class PhotoStream {
  readonly #source = inject(PhotoFeedSource);
  readonly #photos = signal<readonly Photo[]>([]);
  readonly #isLoading = signal(false);
  readonly #hasError = signal(false);

  readonly photos = this.#photos.asReadonly();
  readonly isLoading = this.#isLoading.asReadonly();
  readonly hasError = this.#hasError.asReadonly();

  constructor() {
    void this.loadMore();
  }

  async loadMore(): Promise<void> {
    if (this.#isLoading()) {
      return;
    }

    this.#hasError.set(false);
    this.#isLoading.set(true);
    try {
      const next = await this.#source.loadBatch();
      this.#photos.update((photos) => [...photos, ...next]);
    } catch {
      this.#hasError.set(true);
    } finally {
      this.#isLoading.set(false);
    }
  }
}
