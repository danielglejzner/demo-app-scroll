import { ComponentFixture, TestBed } from '@angular/core/testing';
import { makePhoto } from '../../testing/photo-fixtures';
import { PhotoGrid } from './photo-grid';

describe('PhotoGrid', () => {
  let fixture: ComponentFixture<PhotoGrid>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PhotoGrid] }).compileComponents();
    fixture = TestBed.createComponent(PhotoGrid);
    fixture.componentRef.setInput('photos', [makePhoto('1'), makePhoto('2')]);
    await fixture.whenStable();
  });

  const buttons = (): HTMLButtonElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('button'));

  it('numbers photos accessibly', () => {
    expect(buttons().map((button) => button.getAttribute('aria-label'))).toEqual([
      'Add to favorites: Random photo 1',
      'Add to favorites: Random photo 2',
    ]);
  });

  it('maps favorite IDs to inactive saved tiles', async () => {
    fixture.componentRef.setInput('favoriteIds', new Set(['1']));
    fixture.componentRef.setInput('savedPhotosInactive', true);
    await fixture.whenStable();

    expect(buttons()[0].getAttribute('aria-disabled')).toBe('true');
    expect(buttons()[1].hasAttribute('aria-disabled')).toBe(false);
  });

  it('preserves list semantics when visual markers are removed', () => {
    expect(fixture.nativeElement.querySelector('ul').getAttribute('role')).toBe('list');
  });

  it('loads a screenful eagerly but prioritizes only the first image', () => {
    const images: HTMLImageElement[] = Array.from(fixture.nativeElement.querySelectorAll('img'));
    expect(images.filter((image) => image.getAttribute('loading') === 'eager')).toHaveLength(2);
    expect(images.filter((image) => image.getAttribute('fetchpriority') === 'high')).toHaveLength(
      1,
    );
  });
});
