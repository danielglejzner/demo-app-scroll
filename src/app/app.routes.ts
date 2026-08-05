import { Routes } from '@angular/router';
import { PhotosPage } from './features/photo-library/photos/photos-page';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Photos',
    component: PhotosPage,
  },
  {
    path: 'favorites',
    title: 'Favorites',
    loadComponent: () =>
      import('./features/photo-library/favorites/favorites-page').then((m) => m.FavoritesPage),
  },
  {
    path: 'photos/:id',
    title: 'Photo',
    loadComponent: () =>
      import('./features/photo-library/photo-detail/photo-detail-page').then(
        (m) => m.PhotoDetailPage,
      ),
  },
  { path: '**', redirectTo: '' },
];
