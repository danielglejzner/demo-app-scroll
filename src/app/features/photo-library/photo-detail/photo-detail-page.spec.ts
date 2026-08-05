import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideLocationMocks } from '@angular/common/testing';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { FavoritesStore } from '../favorites/favorites-store';
import { BROWSER_STORAGE, createMemoryStorage } from '../favorites/storage';
import { photoInfoUrl } from '../photo';
import { makePhoto, makeRawPhotoDetails } from '../testing/photo-fixtures';
import { PhotoDetailPage } from './photo-detail-page';

@Component({ template: '' })
class BlankComponent {}

describe('PhotoDetailPage', () => {
  let fixture: ComponentFixture<PhotoDetailPage>;
  let httpMock: HttpTestingController;
  let favorites: FavoritesStore;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PhotoDetailPage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'favorites', component: BlankComponent }]),
        provideLocationMocks(),
        { provide: BROWSER_STORAGE, useValue: createMemoryStorage() },
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    favorites = TestBed.inject(FavoritesStore);
    router = TestBed.inject(Router);
  });

  afterEach(() => httpMock.verify());

  function render(id = 'seed'): void {
    fixture = TestBed.createComponent(PhotoDetailPage);
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
  }

  async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();
  }

  const button = (label: string): HTMLButtonElement | undefined =>
    Array.from<HTMLButtonElement>(fixture.nativeElement.querySelectorAll('button')).find(
      (element) => element.textContent?.includes(label),
    );

  it('loads metadata and renders an aspect-preserving image', async () => {
    render('portrait');
    expect(fixture.nativeElement.querySelector('mat-spinner')).not.toBeNull();

    httpMock.expectOne(photoInfoUrl('portrait')).flush({
      ...makeRawPhotoDetails('portrait'),
      width: 2000,
      height: 4000,
    });
    await settle();

    const image: HTMLImageElement = fixture.nativeElement.querySelector('img');
    expect(image.alt).toBe('Photo by Author portrait');
    expect(image.getAttribute('src')).toBe('https://picsum.photos/seed/portrait/800/1600.webp');
  });

  it('adds a deep-linked photo to favorites', async () => {
    render();
    httpMock.expectOne(photoInfoUrl('seed')).flush(makeRawPhotoDetails('seed'));
    await settle();

    const action = button('Add to favorites')!;
    action.focus();
    action.click();
    fixture.detectChanges();

    expect(favorites.isFavorite('seed')).toBe(true);
    expect(button('Remove from favorites')).toBeDefined();
    expect(document.activeElement).toBe(action);
  });

  it('removes a saved photo and returns to favorites', async () => {
    favorites.add(makePhoto('seed'));
    const navigate = vi.spyOn(router, 'navigate');
    render();
    httpMock.expectOne(photoInfoUrl('seed')).flush(makeRawPhotoDetails('seed'));
    await settle();

    button('Remove from favorites')!.click();

    expect(favorites.isFavorite('seed')).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/favorites']);
  });

  it('shows a useful error when metadata is malformed', async () => {
    render();
    httpMock.expectOne(photoInfoUrl('seed')).flush({ author: 'Missing dimensions' });
    await settle();

    expect(fixture.nativeElement.textContent).toContain('couldn’t find that photo');
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.nativeElement.querySelector('[aria-live="polite"]')?.textContent).toContain(
      'couldn’t load that photo',
    );
    expect(fixture.nativeElement.textContent).not.toContain('Photo details are malformed');
  });
});
