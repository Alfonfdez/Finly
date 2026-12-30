import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';

import { usePhotos } from '../../src/hooks/usePhotos';

const mockSavePickedPhoto = vi.fn(async (_asset: unknown) => 'file:///doc/photos/photo_1_0.jpg');
const mockDeletePhotoFile = vi.fn(async (..._args: unknown[]) => {});

vi.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: vi.fn(),
  launchCameraAsync: vi.fn(),
  requestMediaLibraryPermissionsAsync: vi.fn(),
  launchImageLibraryAsync: vi.fn(),
}));

vi.mock('../../src/utils/photoSave', () => ({
  savePickedPhoto: (asset: unknown) => mockSavePickedPhoto(asset),
}));

vi.mock('../../src/utils/photoUtils', () => ({
  deletePhotoFile: (...args: unknown[]) => mockDeletePhotoFile(...args),
}));

function setPermission(kind: 'camera' | 'library', granted: boolean) {
  const spy =
    kind === 'camera'
      ? (ImagePicker.requestCameraPermissionsAsync as ReturnType<typeof vi.fn>)
      : (ImagePicker.requestMediaLibraryPermissionsAsync as ReturnType<typeof vi.fn>);
  spy.mockResolvedValue({ status: granted ? 'granted' : 'denied' });
}

describe('usePhotos', () => {
  beforeEach(() => {
    mockSavePickedPhoto.mockReset().mockResolvedValue('file:///doc/photos/photo_1_0.jpg');
    const cam = ImagePicker.requestCameraPermissionsAsync as ReturnType<typeof vi.fn>;
    const lib = ImagePicker.requestMediaLibraryPermissionsAsync as ReturnType<typeof vi.fn>;
    cam.mockReset();
    lib.mockReset();
    (ImagePicker.launchCameraAsync as ReturnType<typeof vi.fn>).mockReset();
    (ImagePicker.launchImageLibraryAsync as ReturnType<typeof vi.fn>).mockReset();
    mockDeletePhotoFile.mockReset().mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('initializes with the provided photos', async () => {
    const { result } = await renderHook(() => usePhotos(['a.jpg', 'b.jpg']));
    expect(result.current.photos).toEqual(['a.jpg', 'b.jpg']);
  });

  it('does not take a photo when the camera permission is denied', async () => {
    setPermission('camera', false);
    const { result } = await renderHook(() => usePhotos());
    await act(() => result.current.handleTakePhoto());
    expect(ImagePicker.launchCameraAsync).not.toHaveBeenCalled();
    expect(result.current.photos).toEqual([]);
  });

  it('does not take a photo when the capture is canceled', async () => {
    setPermission('camera', true);
    (ImagePicker.launchCameraAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
      canceled: true,
      assets: [],
    });
    const { result } = await renderHook(() => usePhotos());
    await act(() => result.current.handleTakePhoto());
    expect(mockSavePickedPhoto).not.toHaveBeenCalled();
    expect(result.current.photos).toEqual([]);
  });

  it('saves the captured photo as JPEG and appends it', async () => {
    setPermission('camera', true);
    const asset = { uri: 'file:///tmp/snap.jpg', width: 4000, height: 3000 };
    (ImagePicker.launchCameraAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
      canceled: false,
      assets: [asset],
    });
    const { result } = await renderHook(() => usePhotos());
    await act(() => result.current.handleTakePhoto());
    expect(mockSavePickedPhoto).toHaveBeenCalledWith(asset);
    expect(result.current.photos).toEqual(['file:///doc/photos/photo_1_0.jpg']);
  });

  it('waits for the photo save before appending it', async () => {
    setPermission('camera', true);
    (ImagePicker.launchCameraAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///tmp/snap.jpg' }],
    });
    let resolveSave: ((uri: string) => void) | undefined;
    mockSavePickedPhoto.mockImplementationOnce(() => new Promise<string>((resolve) => { resolveSave = resolve; }));
    const { result } = await renderHook(() => usePhotos());

    const action = result.current.handleTakePhoto();
    await waitFor(() => expect(mockSavePickedPhoto).toHaveBeenCalled());
    expect(result.current.photos).toEqual([]);

    await act(async () => {
      resolveSave?.('file:///doc/photos/photo_2_0.jpg');
      await action;
    });
    expect(result.current.photos).toEqual(['file:///doc/photos/photo_2_0.jpg']);
  });

  it('does not pick when the media library permission is denied', async () => {
    setPermission('library', false);
    const { result } = await renderHook(() => usePhotos());
    await act(() => result.current.handlePickFromGallery());
    expect(ImagePicker.launchImageLibraryAsync).not.toHaveBeenCalled();
    expect(result.current.photos).toEqual([]);
  });

  it('does not pick when the gallery picker is canceled', async () => {
    setPermission('library', true);
    (ImagePicker.launchImageLibraryAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
      canceled: true,
      assets: [],
    });
    const { result } = await renderHook(() => usePhotos());
    await act(() => result.current.handlePickFromGallery());
    expect(mockSavePickedPhoto).not.toHaveBeenCalled();
    expect(result.current.photos).toEqual([]);
  });

  it('saves the picked gallery photo and appends it', async () => {
    setPermission('library', true);
    const asset = { uri: 'file:///tmp/pick.jpg' };
    (ImagePicker.launchImageLibraryAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
      canceled: false,
      assets: [asset],
    });
    const { result } = await renderHook(() => usePhotos());
    await act(() => result.current.handlePickFromGallery());
    expect(mockSavePickedPhoto).toHaveBeenCalledWith(asset);
    expect(result.current.photos).toHaveLength(1);
  });

  it('handles a save failure by logging and alerting', async () => {
    setPermission('camera', true);
    (ImagePicker.launchCameraAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///tmp/snap.jpg' }],
    });
    mockSavePickedPhoto.mockRejectedValueOnce(new Error('encode failed'));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { result } = await renderHook(() => usePhotos());
    await act(() => result.current.handleTakePhoto());
    expect(errorSpy).toHaveBeenCalled();
    expect(result.current.photos).toEqual([]);
    errorSpy.mockRestore();
  });

  it('leaves an existing photo file for the repository to clean up', async () => {
    const { result } = await renderHook(() => usePhotos(['x.jpg', 'y.jpg']));
    await act(() => result.current.handleRemovePhoto('x.jpg'));
    expect(result.current.photos).toEqual(['y.jpg']);

    await act(() => result.current.finalizePhotos());
    expect(mockDeletePhotoFile).not.toHaveBeenCalled();
  });

  it('deletes a newly added photo that is removed before save', async () => {
    setPermission('camera', true);
    (ImagePicker.launchCameraAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///tmp/snap.jpg' }],
    });
    const { result } = await renderHook(() => usePhotos());
    await act(() => result.current.handleTakePhoto());
    const created = result.current.photos[0];

    await act(() => result.current.handleRemovePhoto(created));
    await act(() => result.current.finalizePhotos());
    expect(mockDeletePhotoFile).toHaveBeenCalledWith(created);
  });

  it('deletes unsaved new photos when the form unmounts', async () => {
    setPermission('camera', true);
    (ImagePicker.launchCameraAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///tmp/snap.jpg' }],
    });
    const { result, unmount } = await renderHook(() => usePhotos());
    await act(() => result.current.handleTakePhoto());
    expect(result.current.photos).toHaveLength(1);
    const created = result.current.photos[0];

    await unmount();
    expect(mockDeletePhotoFile).toHaveBeenCalledWith(created);
  });
});
