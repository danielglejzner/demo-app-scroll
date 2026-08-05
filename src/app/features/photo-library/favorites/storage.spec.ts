import { resolveBrowserStorage } from './storage';

describe('resolveBrowserStorage', () => {
  it('uses browser storage when it is writable without leaving its probe behind', () => {
    const removeItem = vi.spyOn(Storage.prototype, 'removeItem');

    expect(resolveBrowserStorage()).toBe(localStorage);
    expect(removeItem).toHaveBeenCalledWith('photo-gallery.storage-probe');
  });

  it('returns a working memory store when browser storage is unavailable', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('QuotaExceededError');
    });

    const storage = resolveBrowserStorage();
    setItem.mockRestore();
    storage.setItem('key', 'value');

    expect(storage).not.toBe(localStorage);
    expect(storage.getItem('key')).toBe('value');
  });
});
