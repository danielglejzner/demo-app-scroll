import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FavoritesStore } from '../favorites/favorites-store';
import { BROWSER_STORAGE, createMemoryStorage } from '../favorites/storage';
import { Photo } from '../photo';
import { makePhoto } from '../testing/photo-fixtures';
import { PhotoFeedSource } from './photo-feed-source';
import { PhotosPage } from './photos-page';

describe('PhotosPage', () => {
  let fixture: ComponentFixture<PhotosPage>;
  let favorites: FavoritesStore;
  let resolveBatch: (photos: readonly Photo[]) => void;
  let rejectBatch: (reason?: unknown) => void;
  let originalIntersectionObserver: typeof window.IntersectionObserver;
  let loadBatch: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    const request = new Promise<readonly Photo[]>((resolve, reject) => {
      resolveBatch = resolve;
      rejectBatch = reject;
    });

    loadBatch = vi.fn(() => request);
    originalIntersectionObserver = window.IntersectionObserver;

    Object.defineProperty(window, 'IntersectionObserver', {
      value: undefined,
      configurable: true,
    });

    await TestBed.configureTestingModule({
      imports: [PhotosPage],
      providers: [
        { provide: PhotoFeedSource, useValue: { loadBatch } },
        { provide: BROWSER_STORAGE, useValue: createMemoryStorage() },
      ],
    }).compileComponents();

    favorites = TestBed.inject(FavoritesStore);
    fixture = TestBed.createComponent(PhotosPage);
    fixture.detectChanges();
  });

  afterEach(() => {
    Object.defineProperty(window, 'IntersectionObserver', {
      value: originalIntersectionObserver,
      configurable: true,
    });
  });

  async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();
  }

  const buttons = (): HTMLButtonElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('app-photo-card button'));

  it('replaces the loader with a batch and the infinite-scroll sentinel', async () => {
    expect(fixture.nativeElement.querySelector('mat-spinner')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('[appInfiniteScroll]')).toBeNull();

    resolveBatch([makePhoto('1'), makePhoto('2')]);
    await settle();

    expect(buttons()).toHaveLength(2);
    expect(fixture.nativeElement.querySelector('mat-spinner')).toBeNull();
    expect(fixture.nativeElement.querySelector('[appInfiniteScroll]')).not.toBeNull();
  });

  it('saves a clicked photo and makes repeat activation unavailable', async () => {
    resolveBatch([makePhoto('1')]);
    await settle();

    const savedButton = buttons()[0];
    savedButton.focus();
    savedButton.click();
    await fixture.whenStable();

    expect(favorites.isFavorite('1')).toBe(true);
    expect(savedButton.getAttribute('aria-label')).toBe('Saved: Random photo 1');
    expect(savedButton.getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement).toBe(savedButton);
  });

  it('shows a retry action after a failed batch without retrying automatically', async () => {
    rejectBatch(new Error('Unavailable'));
    await settle();

    expect(fixture.nativeElement.textContent).toContain('couldn’t load more photos');
    expect(fixture.nativeElement.querySelector('[appInfiniteScroll]')).toBeNull();
    expect(loadBatch).toHaveBeenCalledOnce();
  });
});
