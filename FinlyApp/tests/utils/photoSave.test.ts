import { describe, it, expect, beforeEach, vi } from 'vitest';
import { savePickedPhoto } from '../../src/utils/photoSave';

const HASH = 'a'.repeat(64);

const mocks = vi.hoisted(() => ({
  manipulate: vi.fn(),
  resize: vi.fn(),
  renderAsync: vi.fn(),
  saveAsync: vi.fn(),
  digest: vi.fn(async (_algorithm: string, _data: string) => 'a'.repeat(64)),
  copy: vi.fn(),
  delete: vi.fn(),
  create: vi.fn(),
  deletedUris: [] as string[],
  copies: [] as { from: string; to: string }[],
  existingUris: new Set<string>(['file:///cache/rendered.jpg']),
  platform: { isWeb: false },
}));

vi.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  CryptoEncoding: { HEX: 'hex' },
  digestStringAsync: (algorithm: string, data: string) => mocks.digest(algorithm, data),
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
      return mocks.existingUris.has(this.uri);
    }
    async base64(): Promise<string> {
      if (!mocks.existingUris.has(this.uri)) throw new Error('missing photo');
      return 'BASE64';
    }
    async copy(dest: { uri: string }) {
      await mocks.copy(this.uri, dest.uri);
      mocks.copies.push({ from: this.uri, to: dest.uri });
      mocks.existingUris.add(dest.uri);
    }
    delete() {
      mocks.delete(this.uri);
      mocks.deletedUris.push(this.uri);
      mocks.existingUris.delete(this.uri);
    }
  }
  return {
    Paths: { document: { uri: 'file:///doc/' } },
    Directory: MockDirectory,
    File: MockFile,
  };
});

const DEST = `file:///doc/photos/photo_${HASH}.jpg`;

describe('savePickedPhoto', () => {
  beforeEach(() => {
    mocks.manipulate.mockReset();
    mocks.resize.mockReset();
    mocks.renderAsync.mockReset().mockResolvedValue({ saveAsync: mocks.saveAsync });
    mocks.saveAsync.mockReset().mockResolvedValue({
      uri: 'file:///cache/rendered.jpg',
      base64: 'QUJD',
    });
    mocks.digest.mockReset().mockResolvedValue(HASH);
    mocks.copy.mockReset().mockResolvedValue(undefined);
    mocks.delete.mockReset();
    mocks.create.mockReset();
    mocks.deletedUris.length = 0;
    mocks.copies.length = 0;
    mocks.existingUris.clear();
    mocks.existingUris.add('file:///cache/rendered.jpg');
    mocks.platform.isWeb = false;
  });

  it('re-encodes a native photo, stores it content-addressed and removes the cache copy', async () => {
    const result = await savePickedPhoto({ uri: 'file:///tmp/pick.jpg', width: 800, height: 600 });

    expect(mocks.manipulate).toHaveBeenCalledWith('file:///tmp/pick.jpg');
    expect(mocks.resize).not.toHaveBeenCalled();
    expect(mocks.saveAsync).toHaveBeenCalledWith({
      compress: 0.7,
      format: 'jpeg',
      base64: false,
    });
    expect(mocks.digest).toHaveBeenCalledWith('SHA-256', 'BASE64');
    expect(result).toEqual({ uri: DEST, created: true });
    expect(mocks.create).toHaveBeenCalledWith('file:///doc/photos/');
    expect(mocks.copies).toEqual([{ from: 'file:///cache/rendered.jpg', to: DEST }]);
    expect(mocks.deletedUris).toEqual(['file:///cache/rendered.jpg']);
  });

  it('reuses an existing content-addressed file and reports created false', async () => {
    mocks.existingUris.add(DEST);

    const result = await savePickedPhoto({ uri: 'file:///tmp/pick.jpg' });

    expect(result).toEqual({ uri: DEST, created: false });
    expect(mocks.copy).not.toHaveBeenCalled();
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.deletedUris).toEqual(['file:///cache/rendered.jpg']);
  });

  it('normalizes the digest to lowercase in the file name', async () => {
    mocks.digest.mockResolvedValue(HASH.toUpperCase());

    const result = await savePickedPhoto({ uri: 'file:///tmp/pick.jpg' });

    expect(result.uri).toBe(DEST);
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

  it('returns an inline JPEG data URI on web and reports created false', async () => {
    mocks.platform.isWeb = true;

    const result = await savePickedPhoto({ uri: 'blob:web-photo', width: 800, height: 600 });

    expect(result).toEqual({ uri: 'data:image/jpeg;base64,QUJD', created: false });
    expect(mocks.saveAsync).toHaveBeenCalledWith({
      compress: 0.7,
      format: 'jpeg',
      base64: true,
    });
    expect(mocks.digest).not.toHaveBeenCalled();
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

  it('removes the cache copy when hashing fails and rejects a missing cache base64', async () => {
    mocks.digest.mockRejectedValueOnce(new Error('crypto failed'));
    await expect(savePickedPhoto({ uri: 'file:///tmp/pick.jpg' })).rejects.toThrow('crypto failed');
    expect(mocks.deletedUris).toEqual(['file:///cache/rendered.jpg']);

    mocks.deletedUris.length = 0;
    mocks.existingUris.delete('file:///cache/rendered.jpg');
    await expect(savePickedPhoto({ uri: 'file:///tmp/pick.jpg' })).rejects.toThrow('missing photo');
    expect(mocks.deletedUris).toEqual([]);
  });
});
