import { ComponentFixture, TestBed } from '@angular/core/testing';
import { makePhoto } from '../../testing/photo-fixtures';
import { PhotoCard } from './photo-card';

describe('PhotoCard', () => {
  let fixture: ComponentFixture<PhotoCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PhotoCard] }).compileComponents();
    fixture = TestBed.createComponent(PhotoCard);
    fixture.componentRef.setInput('photo', makePhoto('1'));
    fixture.componentRef.setInput('position', 3);
    await fixture.whenStable();
  });

  const button = (): HTMLButtonElement => fixture.nativeElement.querySelector('button');

  it('renders the photo with an informative action label', () => {
    const image: HTMLImageElement = fixture.nativeElement.querySelector('img');
    expect(image.src).toContain('/seed/1/400/400');
    expect(image.srcset).toContain('/seed/1/360/360.webp 360w');
    expect(image.alt).toBe('Random photo 3');
    expect(button().getAttribute('aria-label')).toBe('Add to favorites: Random photo 3');
  });

  it('exposes saved state and ignores repeat activation', async () => {
    const activated = vi.fn();
    fixture.componentInstance.activated.subscribe(activated);
    fixture.componentRef.setInput('saved', true);
    fixture.componentRef.setInput('isFavorite', true);
    await fixture.whenStable();

    expect(button().getAttribute('aria-disabled')).toBe('true');
    button().click();
    expect(activated).not.toHaveBeenCalled();
  });
});
