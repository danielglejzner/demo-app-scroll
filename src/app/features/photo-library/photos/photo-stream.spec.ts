import { TestBed } from '@angular/core/testing';
import { makePhoto } from '../testing/photo-fixtures';
import { PhotoFeedSource } from './photo-feed-source';
import { PhotoStream } from './photo-stream';

describe('PhotoStream', () => {
  const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
  let loadBatch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    loadBatch = vi.fn();
    TestBed.configureTestingModule({
      providers: [{ provide: PhotoFeedSource, useValue: { loadBatch } }],
    });
  });

  it('loads immediately and appends subsequent batches', async () => {
    loadBatch.mockResolvedValueOnce([makePhoto('1')]).mockResolvedValueOnce([makePhoto('2')]);

    const stream = TestBed.inject(PhotoStream);
    expect(stream.isLoading()).toBe(true);
    await settle();
    await stream.loadMore();

    expect(stream.photos().map(({ id }) => id)).toEqual(['1', '2']);
  });

  it('ignores overlapping load requests', async () => {
    let resolveRequest!: (photos: readonly ReturnType<typeof makePhoto>[]) => void;
    loadBatch.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );

    const stream = TestBed.inject(PhotoStream);
    void stream.loadMore();

    expect(loadBatch).toHaveBeenCalledOnce();
    resolveRequest([makePhoto('1')]);
    await settle();
  });

  it('stops after a failed batch and allows an explicit retry', async () => {
    loadBatch
      .mockRejectedValueOnce(new Error('Unavailable'))
      .mockResolvedValueOnce([makePhoto('1')]);

    const stream = TestBed.inject(PhotoStream);
    await settle();

    expect(stream.hasError()).toBe(true);
    expect(stream.isLoading()).toBe(false);
    expect(loadBatch).toHaveBeenCalledOnce();

    await stream.loadMore();

    expect(stream.hasError()).toBe(false);
    expect(stream.photos()).toEqual([makePhoto('1')]);
    expect(loadBatch).toHaveBeenCalledTimes(2);
  });
});
