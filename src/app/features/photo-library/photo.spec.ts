import { fullUrl, parsePhotoDetails, photoInfoUrl, thumbnailUrl } from './photo';

describe('photo model', () => {
  it('encodes seeds in stable Picsum URLs', () => {
    expect(thumbnailUrl('a seed')).toBe('https://picsum.photos/seed/a%20seed/400/400.webp');
    expect(photoInfoUrl('a seed')).toBe('https://picsum.photos/seed/a%20seed/info');
  });

  it.each([
    ['landscape', 4000, 2000, '1600/800.webp'],
    ['portrait', 2000, 4000, '800/1600.webp'],
    ['small', 800, 600, '800/600.webp'],
  ])('preserves the %s source aspect ratio', (_label, width, height, expectedSize) => {
    expect(fullUrl('seed', width, height).endsWith(expectedSize)).toBe(true);
  });

  it('validates detail metadata and derives its render URL', () => {
    const details = parsePhotoDetails('seed', {
      author: 'Photographer',
      width: 2000,
      height: 4000,
      url: 'https://example.com/source',
    });

    expect(details.fullUrl).toBe('https://picsum.photos/seed/seed/800/1600.webp');
    expect(() => parsePhotoDetails('seed', { author: 'Photographer' })).toThrow(TypeError);
  });
});
