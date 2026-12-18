import { matchesGalleryPoster } from './paperScene';

describe('matchesGalleryPoster', () => {
  it('recognizes scheduled poster URLs for opening scenes with legacy poster keys', () => {
    const poster = {
      src: '/showcase/showcase-1/poster',
      currentSrc: 'http://localhost/showcase/showcase-1/poster',
    } as HTMLImageElement;

    expect(
      matchesGalleryPoster(poster, '/templates/thumbnails/wedding_01.webp')
    ).toBe(true);
    expect(
      matchesGalleryPoster(poster, '/templates/thumbnails/wedding_03.webp')
    ).toBe(false);
  });

  it('continues to recognize the original static poster path', () => {
    const poster = {
      src: '/templates/thumbnails/wedding_01.webp',
      currentSrc: 'http://localhost/templates/thumbnails/wedding_01.webp',
    } as HTMLImageElement;

    expect(
      matchesGalleryPoster(poster, '/templates/thumbnails/wedding_01.webp')
    ).toBe(true);
  });
});
