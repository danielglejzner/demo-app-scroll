import { Injectable, InjectionToken, inject } from '@angular/core';
import { PHOTOS_PER_BATCH, Photo, createPhoto } from '../photo';

export const PHOTO_FEED_DELAY_RANGE_MS = { min: 200, max: 300 } as const;

let fallbackSeedSequence = 0;

export function randomFeedDelay(random: () => number = Math.random): number {
  const { min, max } = PHOTO_FEED_DELAY_RANGE_MS;
  return Math.round(min + random() * (max - min));
}

export function createPhotoSeed(
  randomUUID: (() => string) | null = globalThis.crypto?.randomUUID
    ? () => globalThis.crypto.randomUUID()
    : null,
  random: () => number = Math.random,
  now: () => number = Date.now,
): string {
  try {
    if (randomUUID) {
      return randomUUID();
    }
  } catch {
    // Fall through when UUID generation is exposed but unavailable in the current context.
  }

  fallbackSeedSequence += 1;
  const randomPart = Math.floor(random() * Number.MAX_SAFE_INTEGER).toString(36);
  return `${now().toString(36)}-${fallbackSeedSequence.toString(36)}-${randomPart}`;
}

export const PHOTO_FEED_DELAY_MS = new InjectionToken<() => number>('PHOTO_FEED_DELAY_MS', {
  providedIn: 'root',
  factory: () => randomFeedDelay,
});

@Injectable({ providedIn: 'root' })
export class PhotoFeedSource {
  readonly #delay = inject(PHOTO_FEED_DELAY_MS);

  async loadBatch(count = PHOTOS_PER_BATCH): Promise<readonly Photo[]> {
    await new Promise((resolve) => setTimeout(resolve, this.#delay()));
    return Array.from({ length: count }, () => createPhoto(createPhotoSeed()));
  }
}
