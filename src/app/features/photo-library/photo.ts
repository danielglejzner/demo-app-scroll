export const PICSUM_BASE_URL = 'https://picsum.photos';
export const PHOTOS_PER_BATCH = 24;

export interface Photo {
  readonly id: string;
  readonly thumbnailUrl: string;
}

export interface PhotoDetails extends Photo {
  readonly author: string;
  readonly width: number;
  readonly height: number;
  readonly sourceUrl: string;
  readonly fullUrl: string;
}

export interface StoredPhoto {
  readonly id: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function encoded(id: string): string {
  return encodeURIComponent(id);
}

export function thumbnailUrl(id: string, size = 400): string {
  return `${PICSUM_BASE_URL}/seed/${encoded(id)}/${size}/${size}.webp`;
}

export function photoInfoUrl(id: string): string {
  return `${PICSUM_BASE_URL}/seed/${encoded(id)}/info`;
}

export function fullUrl(id: string, width: number, height: number, maxDimension = 1600): string {
  const scale = Math.min(1, maxDimension / Math.max(width, height));
  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));
  return `${PICSUM_BASE_URL}/seed/${encoded(id)}/${targetWidth}/${targetHeight}.webp`;
}

export function createPhoto(id: string): Photo {
  if (!id) {
    throw new TypeError('Photo id cannot be empty.');
  }
  return { id, thumbnailUrl: thumbnailUrl(id) };
}

export function toStoredPhoto(photo: Photo): StoredPhoto {
  return { id: photo.id };
}

export function isStoredPhoto(value: unknown): value is StoredPhoto {
  return isRecord(value) && typeof value['id'] === 'string' && value['id'].length > 0;
}

export function parsePhotoDetails(id: string, value: unknown): PhotoDetails {
  if (!isRecord(value)) {
    throw new TypeError('Expected photo details.');
  }

  const author = value['author'];
  const width = value['width'];
  const height = value['height'];
  const sourceUrl = value['url'];

  if (
    typeof author !== 'string' ||
    typeof width !== 'number' ||
    width <= 0 ||
    typeof height !== 'number' ||
    height <= 0
  ) {
    throw new TypeError('Photo details are malformed.');
  }

  return {
    ...createPhoto(id),
    author,
    width,
    height,
    sourceUrl: typeof sourceUrl === 'string' ? sourceUrl : '',
    fullUrl: fullUrl(id, width, height),
  };
}
