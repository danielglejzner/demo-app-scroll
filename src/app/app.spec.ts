import { provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';
import { FavoritesPage } from './features/photo-library/favorites/favorites-page';
import { BROWSER_STORAGE, createMemoryStorage } from './features/photo-library/favorites/storage';
import { PhotoDetailPage } from './features/photo-library/photo-detail/photo-detail-page';
import { PhotoFeedSource } from './features/photo-library/photos/photo-feed-source';
import { PhotosPage } from './features/photo-library/photos/photos-page';

describe('App routing', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideLocationMocks(),
        {
          provide: PhotoFeedSource,
          useValue: { loadBatch: () => Promise.resolve([]) },
        },
        { provide: BROWSER_STORAGE, useValue: createMemoryStorage() },
      ],
    }).compileComponents();

    harness = await RouterTestingHarness.create();
  });

  it.each([
    ['/', PhotosPage],
    ['/favorites', FavoritesPage],
  ])('activates the expected component at %s', async (url, component) => {
    await harness.navigateByUrl(url);
    expect(harness.routeDebugElement?.componentInstance).toBeInstanceOf(component);
  });

  it('defines a lazy detail route with an id parameter', async () => {
    const route = routes.find(({ path }) => path === 'photos/:id');
    expect(route).toBeDefined();
    expect(await route!.loadComponent!()).toBe(PhotoDetailPage);
  });

  it('redirects unknown URLs to the photostream', async () => {
    await harness.navigateByUrl('/missing');
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('sets the route title', async () => {
    await harness.navigateByUrl('/favorites');
    expect(document.title).toBe('Favorites');
  });
});
