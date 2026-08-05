import { Photo, createPhoto } from '../photo';

export function makePhoto(id: string, overrides: Partial<Photo> = {}): Photo {
  return { ...createPhoto(id), ...overrides };
}

export function makeRawPhotoDetails(id: string): Record<string, unknown> {
  return {
    id: 'catalog-id',
    author: `Author ${id}`,
    width: 5000,
    height: 3333,
    url: `https://unsplash.com/photos/${id}`,
    download_url: `https://picsum.photos/id/catalog-id/5000/3333`,
  };
}
