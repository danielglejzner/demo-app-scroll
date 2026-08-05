import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FavoritesStore } from '../favorites/favorites-store';
import { Photo } from '../photo';
import { PhotoGrid } from '../ui/photo-grid/photo-grid';
import { InfiniteScroll } from './infinite-scroll';
import { PhotoStream } from './photo-stream';

@Component({
  selector: 'app-photos-page',
  imports: [PhotoGrid, InfiniteScroll, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './photos-page.html',
  styleUrl: './photos-page.scss',
})
export class PhotosPage {
  protected readonly stream = inject(PhotoStream);
  protected readonly favorites = inject(FavoritesStore);

  protected save(photo: Photo): void {
    this.favorites.add(photo);
  }
}
