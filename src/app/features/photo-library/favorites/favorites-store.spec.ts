import { TestBed } from '@angular/core/testing';
import { makePhoto } from '../testing/photo-fixtures';
import { FAVORITES_STORAGE_KEY, FavoritesStore } from './favorites-store';
import { BROWSER_STORAGE, KeyValueStorage, createMemoryStorage } from './storage';

function configure(storage: KeyValueStorage = createMemoryStorage()): FavoritesStore {
  TestBed.configureTestingModule({
    providers: [{ provide: BROWSER_STORAGE, useValue: storage }],
  });
  return TestBed.inject(FavoritesStore);
}

describe('FavoritesStore', () => {
  it('adds idempotently and removes by id', () => {
    const store = configure();
    store.add(makePhoto('1'));
    store.add(makePhoto('1'));
    store.add(makePhoto('2'));
    store.remove('1');

    expect(store.photos().map(({ id }) => id)).toEqual(['2']);
  });

  it('persists only stable seeds and restores them', () => {
    const storage = createMemoryStorage();
    configure(storage).add(makePhoto('9'));
    expect(JSON.parse(storage.getItem(FAVORITES_STORAGE_KEY)!)).toEqual([{ id: '9' }]);

    TestBed.resetTestingModule();
    expect(configure(storage).photos()).toEqual([makePhoto('9')]);
  });

  it('keeps valid records when storage contains malformed entries', () => {
    const storage = createMemoryStorage();
    storage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify([{ id: '1', thumbnailUrl: 'javascript:alert(1)' }, { id: 2 }, { id: '3' }]),
    );

    const photos = configure(storage).photos();
    expect(photos.map(({ id }) => id)).toEqual(['1', '3']);
    expect(photos[0].thumbnailUrl).toBe('https://picsum.photos/seed/1/400/400.webp');
  });

  it.each(['read', 'write'])('continues in memory when storage %s fails', (operation) => {
    const storage: KeyValueStorage = {
      getItem: () => {
        if (operation === 'read') throw new DOMException('SecurityError');
        return null;
      },
      setItem: () => {
        if (operation === 'write') throw new DOMException('QuotaExceededError');
      },
      removeItem: () => {},
    };

    const store = configure(storage);
    expect(() => store.add(makePhoto('1'))).not.toThrow();
    expect(store.isFavorite('1')).toBe(true);
  });
});
