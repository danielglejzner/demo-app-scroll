import { Component, computed, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Photo, thumbnailUrl } from '../../photo';

const THUMBNAIL_WIDTHS = [240, 320, 360, 400] as const;

@Component({
  selector: 'app-photo-card',
  imports: [MatIconModule],
  templateUrl: './photo-card.html',
  styleUrl: './photo-card.scss',
})
export class PhotoCard {
  readonly photo = input.required<Photo>();
  readonly position = input.required<number>();
  readonly isFavorite = input(false);
  readonly saved = input(false);
  readonly actionLabel = input('Add to favorites');
  readonly eager = input(false);
  readonly highPriority = input(false);

  readonly activated = output<Photo>();

  protected readonly altText = computed(() => `Random photo ${this.position()}`);
  protected readonly thumbnailSrcSet = computed(() =>
    THUMBNAIL_WIDTHS.map((width) => `${thumbnailUrl(this.photo().id, width)} ${width}w`).join(', '),
  );
  protected readonly accessibleName = computed(() =>
    this.saved() ? `Saved: ${this.altText()}` : `${this.actionLabel()}: ${this.altText()}`,
  );

  protected activate(): void {
    if (!this.saved()) {
      this.activated.emit(this.photo());
    }
  }
}
