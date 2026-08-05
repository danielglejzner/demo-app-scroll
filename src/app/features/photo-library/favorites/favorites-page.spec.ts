import { provideLocationMocks } from '@angular/common/testing';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { makePhoto } from '../testing/photo-fixtures';
import { FavoritesPage } from './favorites-page';
import { FavoritesStore } from './favorites-store';
import { BROWSER_STORAGE, createMemoryStorage } from './storage';

@Component({ template: '' })
class BlankComponent {}

describe('FavoritesPage', () => {
  let fixture: ComponentFixture<FavoritesPage>;
  let favorites: FavoritesStore;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FavoritesPage],
      providers: [
        provideRouter([
          { path: '', component: BlankComponent },
          { path: 'photos/:id', component: BlankComponent },
        ]),
        provideLocationMocks(),
        { provide: BROWSER_STORAGE, useValue: createMemoryStorage() },
      ],
    }).compileComponents();

    favorites = TestBed.inject(FavoritesStore);
    router = TestBed.inject(Router);
  });

  async function render(): Promise<void> {
    fixture = TestBed.createComponent(FavoritesPage);
    await fixture.whenStable();
  }

  const tiles = (): HTMLButtonElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('app-photo-card button'));

  it('shows a useful empty state linking to the photostream', async () => {
    await render();

    expect(fixture.nativeElement.textContent).toContain('haven’t saved any photos yet');
    expect(fixture.nativeElement.querySelector('a[href="/"]')?.textContent).toContain(
      'Browse photos',
    );
    expect(tiles()).toHaveLength(0);
  });

  it('renders every favorite and opens the selected detail page', async () => {
    favorites.add(makePhoto('1'));
    favorites.add(makePhoto('2'));
    const navigate = vi.spyOn(router, 'navigate');
    await render();

    expect(tiles()).toHaveLength(2);
    expect(fixture.nativeElement.textContent).toContain('2 saved');
    expect(tiles()[0].getAttribute('aria-label')).toContain('Open:');

    tiles()[1].click();
    expect(navigate).toHaveBeenCalledWith(['/photos', '2']);
  });
});
