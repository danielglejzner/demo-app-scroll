import { TestBed } from '@angular/core/testing';
import {
  PHOTO_FEED_DELAY_MS,
  PhotoFeedSource,
  createPhotoSeed,
  randomFeedDelay,
} from './photo-feed-source';

describe('PhotoFeedSource', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it.each([
    [0, 200],
    [0.5, 250],
    [1, 300],
  ])('maps an RNG value of %s to a %sms delay', (random, expected) => {
    expect(randomFeedDelay(() => random)).toBe(expected);
  });

  it('creates unique fallback seeds when randomUUID is unavailable', () => {
    const first = createPhotoSeed(
      null,
      () => 0.5,
      () => 1_000,
    );
    const second = createPhotoSeed(
      null,
      () => 0.5,
      () => 1_000,
    );

    expect(first).not.toBe(second);
    expect(first).toMatch(/^rs-[a-z0-9]+-[a-z0-9]+$/);
  });

  it('returns a delayed batch with stable unique seeds', async () => {
    vi.useFakeTimers();
    vi.spyOn(crypto, 'randomUUID')
      .mockReturnValueOnce('00000000-0000-4000-8000-000000000001')
      .mockReturnValueOnce('00000000-0000-4000-8000-000000000002');
    TestBed.configureTestingModule({
      providers: [{ provide: PHOTO_FEED_DELAY_MS, useValue: () => 250 }],
    });

    const request = TestBed.inject(PhotoFeedSource).loadBatch(2);
    let settled = false;
    void request.then(() => (settled = true));

    await vi.advanceTimersByTimeAsync(249);
    expect(settled).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    await expect(request).resolves.toEqual([
      expect.objectContaining({ id: '00000000-0000-4000-8000-000000000001' }),
      expect.objectContaining({ id: '00000000-0000-4000-8000-000000000002' }),
    ]);
  });
});
