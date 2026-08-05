import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { Photo } from '../photo';
import { PhotoGrid } from '../ui/photo-grid/photo-grid';
import { FavoritesStore } from './favorites-store';

@Component({
  selector: 'app-favorites-page',
  imports: [PhotoGrid, MatButtonModule, MatIconModule, RouterLink],
  templateUrl: './favorites-page.html',
  styleUrl: './favorites-page.scss',
})
export class FavoritesPage {
  protected readonly favorites = inject(FavoritesStore);
  readonly #router = inject(Router);

  protected open(photo: Photo): void {
    void this.#router.navigate(['/photos', photo.id]);
  }
}
