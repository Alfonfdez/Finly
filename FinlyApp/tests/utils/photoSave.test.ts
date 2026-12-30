import { describe, it, expect, beforeEach, vi } from 'vitest';
import { savePickedPhoto } from '../../src/utils/photoSave';

const mocks = vi.hoisted(() => ({
  manipulate: vi.fn(),
  resize: vi.fn(),
  renderAsync: vi.fn(),
  saveAsync: vi.fn(),
  copy: vi.fn(),
  delete: vi.fn(),
  create: vi.fn(),
  deletedUris: [] as string[],
  copies: [] as { from: string; to: string }[],
  cacheExists: true,
  platform: { isWeb: false },
}));

vi.mock('expo-image-manipulator', () => ({
  ImageManipulator: {
    manipulate: (uri: string) => {
      mocks.manipulate(uri);
      return { resize: mocks.resize, renderAsync: mocks.renderAsync };
    },
  },
  SaveFormat: { JPEG: 'jpeg' },
}));

vi.mock('../../src/utils/platform', () => ({
  get isWeb() {
    return mocks.platform.isWeb;
  },
  get isNative() {
    return !mocks.platform.isWeb;
  },
  isAndroid: false,
  isAndroidPlatform: () => false,
}));

vi.mock('expo-file-system', () => {
  class MockDirectory {
    uri: string;
    constructor(...parts: (string | { uri: string })[]) {
      const [first, ...rest] = parts;
      const base = typeof first === 'string' ? first : first.uri;
      this.uri = `${base.replace(/\/$/, '')}/${rest.join('/')}${rest.length > 0 ? '/' : ''}`;
    }
    create() {
      mocks.create(this.uri);
    }
  }
  class MockFile {
    uri: string;
    constructor(base: string | { uri: string }, name?: string) {
      if (typeof base === 'string') {
        this.uri = name === undefined ? base : `${base}${name}`;
      } else {
        this.uri = name === undefined ? base.uri : `${base.uri}${name}`;
      }
    }
    get exists(): boolean {
      return this.uri === 'file:///cache/rendered.jpg' && mocks.cacheExists;
    }
    async copy(dest: { uri: string }) {
      await mocks.copy(this.uri, dest.uri);
      mocks.copies.push({ from: this.uri, to: dest.uri });
    }
    delete() {
      mocks.delete(this.uri);
      mocks.deletedUris.push(this.uri);
    }
  }
  return {
    Paths: { document: { uri: 'file:///doc/' } },
    Directory: MockDirectory,
    File: MockFile,
  };
});

describe('savePickedPhoto', () => {
  beforeEach(() => {
    mocks.manipulate.mockReset();
    mocks.resize.mockReset();
    mocks.renderAsync.mockReset().mockResolvedValue({ saveAsync: mocks.saveAsync });
    mocks.saveAsync.mockReset().mockResolvedValue({
      uri: 'file:///cache/rendered.jpg',
      base64: 'QUJD',
    });
    mocks.copy.mockReset().mockResolvedValue(undefined);
    mocks.delete.mockReset();
    mocks.create.mockReset();
    mocks.deletedUris.length = 0;
    mocks.copies.length = 0;
    mocks.cacheExists = true;
    mocks.platform.isWeb = false;
  });

  it('re-encodes native photos as JPEG and removes the cache copy', async () => {
    const uri = await savePickedPhoto({ uri: 'file:///tmp/pick.jpg', width: 800, height: 600 });

    expect(mocks.manipulate).toHaveBeenCalledWith('file:///tmp/pick.jpg');
    expect(mocks.resize).not.toHaveBeenCalled();
    expect(mocks.saveAsync).toHaveBeenCalledWith({
      compress: 0.7,
      format: 'jpeg',
      base64: false,
    });
    expect(mocks.create).toHaveBeenCalledWith('file:///doc/photos/');
    expect(uri).toMatch(/^file:\/\/\/doc\/photos\/photo_\d+_\d+\.jpg$/);
    expect(mocks.copies).toEqual([{ from: 'file:///cache/rendered.jpg', to: uri }]);
    expect(mocks.deletedUris).toEqual(['file:///cache/rendered.jpg']);
  });

  it('downscales a landscape photo to 1600 px on the longest side', async () => {
    await savePickedPhoto({ uri: 'file:///tmp/big.jpg', width: 4000, height: 3000 });

    expect(mocks.resize).toHaveBeenCalledWith({ width: 1600, height: 1200 });
  });

  it('downscales a portrait photo to 1600 px on the longest side', async () => {
    await savePickedPhoto({ uri: 'file:///tmp/big.jpg', width: 1200, height: 3000 });

    expect(mocks.resize).toHaveBeenCalledWith({ width: 640, height: 1600 });
  });

  it('does not upscale a photo already within the dimension limit', async () => {
    await savePickedPhoto({ uri: 'file:///tmp/small.jpg', width: 1600, height: 900 });

    expect(mocks.resize).not.toHaveBeenCalled();
  });

  it('skips resizing when the asset dimensions are unknown', async () => {
    await savePickedPhoto({ uri: 'file:///tmp/unknown.jpg' });

    expect(mocks.resize).not.toHaveBeenCalled();
  });

  it('returns an inline JPEG data URI on web', async () => {
    mocks.platform.isWeb = true;

    const uri = await savePickedPhoto({ uri: 'blob:web-photo', width: 800, height: 600 });

    expect(uri).toBe('data:image/jpeg;base64,QUJD');
    expect(mocks.saveAsync).toHaveBeenCalledWith({
      compress: 0.7,
      format: 'jpeg',
      base64: true,
    });
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.copy).not.toHaveBeenCalled();
  });

  it('rejects a web save without a base64 payload', async () => {
    mocks.platform.isWeb = true;
    mocks.saveAsync.mockResolvedValueOnce({ uri: 'blob:out' });

    await expect(savePickedPhoto({ uri: 'blob:web-photo' })).rejects.toThrow('no base64');
  });

  it('removes the cache copy even when copying to storage fails', async () => {
    mocks.copy.mockRejectedValueOnce(new Error('copy failed'));

    await expect(savePickedPhoto({ uri: 'file:///tmp/pick.jpg' })).rejects.toThrow('copy failed');
    expect(mocks.deletedUris).toEqual(['file:///cache/rendered.jpg']);
  });

  it('cleans up the cache copy only when it exists', async () => {
    mocks.cacheExists = false;

    await savePickedPhoto({ uri: 'file:///tmp/pick.jpg' });

    expect(mocks.delete).not.toHaveBeenCalled();
  });
});
