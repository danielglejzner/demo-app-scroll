import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { FavoritesStore } from '../favorites/favorites-store';
import { createPhoto, parsePhotoDetails, photoInfoUrl } from '../photo';

@Component({
  selector: 'app-photo-detail-page',
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule, RouterLink],
  templateUrl: './photo-detail-page.html',
  styleUrl: './photo-detail-page.scss',
})
export class PhotoDetailPage {
  readonly id = input.required<string>();

  readonly #favorites = inject(FavoritesStore);
  readonly #router = inject(Router);

  protected readonly details = httpResource(() => photoInfoUrl(this.id()), {
    parse: (value) => parsePhotoDetails(this.id(), value),
  });

  protected readonly isFavorite = computed(() => this.#favorites.isFavorite(this.id()));

  protected toggleFavorite(): void {
    if (this.isFavorite()) {
      this.#favorites.remove(this.id());
      void this.#router.navigate(['/favorites']);
      return;
    }

    this.#favorites.add(createPhoto(this.id()));
  }
}
