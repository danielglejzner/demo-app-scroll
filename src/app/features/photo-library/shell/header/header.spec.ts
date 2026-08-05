import { provideLocationMocks } from '@angular/common/testing';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { FavoritesStore } from '../../favorites/favorites-store';
import { BROWSER_STORAGE, createMemoryStorage } from '../../favorites/storage';
import { makePhoto } from '../../testing/photo-fixtures';
import { Header } from './header';

@Component({ template: '' })
class BlankComponent {}

describe('Header', () => {
  let fixture: ComponentFixture<Header>;
  let router: Router;
  let favorites: FavoritesStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [
        provideRouter([
          { path: '', component: BlankComponent },
          { path: 'favorites', component: BlankComponent },
          { path: 'photos/:id', component: BlankComponent },
        ]),
        provideLocationMocks(),
        { provide: BROWSER_STORAGE, useValue: createMemoryStorage() },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    favorites = TestBed.inject(FavoritesStore);
    fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
  });

  const links = (): HTMLAnchorElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('a[matButton]'));
  it('offers exactly the two required views', () => {
    expect(links().map((link) => link.getAttribute('href'))).toEqual(['/', '/favorites']);
    expect(links().map((link) => link.textContent?.trim())).toEqual([
      expect.stringContaining('Photos'),
      expect.stringContaining('Favorites'),
    ]);
  });

  it.each([
    ['/', '/'],
    ['/favorites', '/favorites'],
    ['/photos/42', undefined],
  ])('marks the correct active view at %s', async (url, activeHref) => {
    await router.navigateByUrl(url);
    await fixture.whenStable();

    for (const link of links()) {
      const isActive = link.getAttribute('href') === activeHref;
      expect(link.classList.contains('app-toolbar__link--active')).toBe(isActive);
      expect(link.getAttribute('aria-current')).toBe(isActive ? 'page' : null);
    }
  });

  it('keeps the visible and accessible favorites counts in sync', async () => {
    favorites.add(makePhoto('1'));
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.app-toolbar__badge')?.textContent).toBe('1');
    expect(fixture.nativeElement.querySelector('.sr-only')?.textContent).toBe('1 photo saved');

    favorites.add(makePhoto('2'));
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.sr-only')?.textContent).toBe('2 photos saved');
  });
});
