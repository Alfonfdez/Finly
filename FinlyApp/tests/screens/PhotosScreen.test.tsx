import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { useState, type ReactNode } from 'react';
import PhotosScreen from '../../src/screens/PhotosScreen';
import { buildAppMock, getAppStub, setAppData, resetAppStub } from '../component/helpers/appStub';
import { resetStub, setConfig } from '../component/helpers/configStub';
import type { Category, Transaction } from '../../src/database/types';

const mocks = vi.hoisted(() => ({
  listWithPhotos: vi.fn(),
  getBackupBaseBytes: vi.fn(async () => 1000),
  removePhotoRefs: vi.fn(async (_refs: { transactionId: number; uri: string }[]) => ({
    refsRemoved: 1,
    releasedUris: [] as string[],
  })),
  removePhotoUris: vi.fn(async (_uris: string[], _options?: { deleteFiles?: boolean }) => ({
    refsRemoved: 1,
    releasedUris: [] as string[],
  })),
  listStoredPhotoFiles: vi.fn(() => [] as { name: string; size: number }[]),
}));

let setHeaderNode: ((node: ReactNode) => void) | null = null;
const nav = {
  navigate: vi.fn(),
  setOptions: vi.fn((opts: { headerRight?: (() => ReactNode) | null }) => {
    setHeaderNode?.(opts.headerRight ? opts.headerRight() : null);
  }),
};

function HeaderHost() {
  const [node, setNode] = useState<ReactNode>(null);
  setHeaderNode = setNode;
  return <>{node}</>;
}

vi.mock('../../src/database', () => ({
  transactionRepository: {
    listWithPhotos: () => mocks.listWithPhotos(),
    removePhotoRefs: (refs: { transactionId: number; uri: string }[]) => mocks.removePhotoRefs(refs),
    removePhotoUris: (uris: string[], options?: { deleteFiles?: boolean }) =>
      mocks.removePhotoUris(uris, options),
  },
  getBackupBaseBytes: () => mocks.getBackupBaseBytes(),
}));

vi.mock('../../src/utils/photoStorage', () => ({
  listStoredPhotoFiles: () => mocks.listStoredPhotoFiles(),
}));

vi.mock('../../src/utils/platform', () => ({
  isWeb: false,
  isNative: true,
  isAndroid: false,
  isIOS: true,
  isAndroidPlatform: () => false,
}));

vi.mock('@react-navigation/native', async () => {
  const React = await import('react');
  return {
    useNavigation: () => nav,
    useFocusEffect: (cb: () => void | (() => void)) => {
      React.useEffect(cb, [cb]);
    },
  };
});

vi.mock('../../src/context/AppContext', () => ({
  useApp: () => buildAppMock(),
  AppProvider: ({ children }: { children: ReactNode }) => children as ReactNode,
}));

const DATA_1 = 'data:image/jpeg;base64,QUJD';
const DATA_2 = 'data:image/png;base64,REVG';
const MISSING_FILE = 'file:///doc/photos/photo_9_0.jpg';

const categories: Category[] = [
  { id: 3, user_id: 1, name: 'Groceries', icon: 'cart', color: '#22D3EE', type: 'expense', created_at: '2026-01-01' },
  { id: 19, user_id: 1, name: 'Restaurants', icon: 'restaurant', color: '#FB923C', type: 'expense', created_at: '2026-01-01' },
];

function makeTransaction(
  id: number,
  categoryId: number,
  description: string | null,
  date: string,
  photos: string[],
): Transaction {
  return {
    id,
    account_id: 1,
    category_id: categoryId,
    type: 'expense',
    amount: 10,
    description,
    photo: JSON.stringify(photos),
    date,
    updated_at: null,
    created_at: date,
  };
}

const transactions: Transaction[] = [
  makeTransaction(1, 3, 'Weekly shop', '2026-12-29 10:00:00', [DATA_1]),
  makeTransaction(2, 3, 'Lunch box', '2026-12-28 10:00:00', [DATA_2]),
  makeTransaction(3, 19, 'Dinner', '2026-12-27 10:00:00', [MISSING_FILE]),
];

const renderScreen = () => render(<><HeaderHost /><PhotosScreen /></>);

describe('PhotosScreen', () => {
  beforeEach(() => {
    setConfig({ language: 'en' });
    setAppData({ categories });
    nav.navigate.mockClear();
    nav.setOptions.mockClear();
    mocks.listWithPhotos.mockReset().mockResolvedValue(transactions);
    mocks.getBackupBaseBytes.mockReset().mockResolvedValue(1000);
    mocks.removePhotoRefs.mockReset().mockResolvedValue({ refsRemoved: 1, releasedUris: [] });
    mocks.removePhotoUris.mockReset().mockResolvedValue({ refsRemoved: 1, releasedUris: [] });
    mocks.listStoredPhotoFiles.mockReset().mockReturnValue([]);
  });

  afterEach(() => {
    resetAppStub();
    resetStub();
    vi.restoreAllMocks();
  });

  it('renders the summary, category groups, transaction cards, sizes and missing banner', async () => {
    const view = await renderScreen();

    await waitFor(() => expect(view.getByText('2 photos')).toBeTruthy());
    expect(view.getByText('6 B')).toBeTruthy();
    expect(view.getByText(/Backup estimate/)).toBeTruthy();
    expect(view.getByText('Groceries')).toBeTruthy();
    expect(view.getByText('Restaurants')).toBeTruthy();
    expect(view.getByText('Weekly shop')).toBeTruthy();
    expect(view.getByText('Lunch box')).toBeTruthy();
    expect(view.getByText('Dinner')).toBeTruthy();
    expect(view.getAllByText('Missing photo').length).toBeGreaterThan(0);
    expect(view.getByText('1 missing photo')).toBeTruthy();
    expect(view.getByText('The original files are gone. Only the references remain.')).toBeTruthy();
    expect(view.getByText('Show only missing')).toBeTruthy();
    expect(view.getByText('Remove missing')).toBeTruthy();
    // Missing references do not inflate the visible photo count.
    expect(view.queryByText('3 photos')).toBeNull();
  });

  it('shows the empty state when there are no photos', async () => {
    mocks.listWithPhotos.mockResolvedValue([]);
    const view = await renderScreen();

    await waitFor(() => expect(view.getByText('No photos yet')).toBeTruthy());
    expect(view.getByText('Add photos from a transaction.')).toBeTruthy();
    expect(view.getByText('0 photos')).toBeTruthy();
    expect(view.queryByLabelText('Enter select mode')).toBeNull();
  });

  it('filters by transaction comment and shows the no-results state', async () => {
    const view = await renderScreen();
    await waitFor(() => expect(view.getByText('Weekly shop')).toBeTruthy());

    await fireEvent.press(view.getByRole('button', { name: 'Search' }));
    await waitFor(() => expect(view.getByPlaceholderText('Search photos')).toBeTruthy());
    await fireEvent.changeText(view.getByPlaceholderText('Search photos'), 'lunch');
    expect(view.getByText('Lunch box')).toBeTruthy();
    expect(view.queryByText('Weekly shop')).toBeNull();
    expect(view.queryByText('Restaurants')).toBeNull();

    await fireEvent.changeText(view.getByPlaceholderText('Search photos'), 'groceries');
    expect(view.getByText('Weekly shop')).toBeTruthy();
    expect(view.getByText('Lunch box')).toBeTruthy();

    await fireEvent.changeText(view.getByPlaceholderText('Search photos'), 'zzzz');
    expect(view.getByText('No results found')).toBeTruthy();
  });

  it('filters missing references and removes them without deleting files', async () => {
    mocks.listWithPhotos
      .mockResolvedValueOnce(transactions)
      .mockResolvedValueOnce(transactions.filter(tx => tx.id !== 3));
    const view = await renderScreen();
    await waitFor(() => expect(view.getByText('Dinner')).toBeTruthy());

    await fireEvent.press(view.getByRole('button', { name: 'Show only missing' }));
    expect(view.getByText('Dinner')).toBeTruthy();
    expect(view.queryByText('Weekly shop')).toBeNull();

    await fireEvent.press(view.getByRole('button', { name: 'Remove missing' }));
    await waitFor(() => expect(view.getByText(/Remove 1 missing photo reference/)).toBeTruthy());
    const confirmButtons = view.getAllByText('Remove missing');
    await fireEvent.press(confirmButtons[confirmButtons.length - 1]);

    await waitFor(() => expect(mocks.removePhotoUris).toHaveBeenCalledWith([MISSING_FILE], { deleteFiles: false }));
    await waitFor(() => expect(mocks.listWithPhotos).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(view.queryByText('Dinner')).toBeNull());
    expect(view.getByText(/Backup estimate/)).toBeTruthy();
  });

  it('selects all visible filtered photos and deletes them with file cleanup', async () => {
    const view = await renderScreen();
    await waitFor(() => expect(view.getByText('Weekly shop')).toBeTruthy());

    await fireEvent.press(view.getByRole('button', { name: 'Enter select mode' }));
    await waitFor(() => expect(view.getByText('Select all photos')).toBeTruthy());

    await fireEvent.press(view.getByRole('button', { name: 'Search' }));
    await fireEvent.changeText(view.getByPlaceholderText('Search photos'), 'lunch');
    const selectAll = view.getAllByRole('checkbox')[0];
    await fireEvent.press(selectAll);
    // Only the visible filtered photo reference is selected and counted.
    expect(view.getByText('1 photo')).toBeTruthy();
    await fireEvent.press(view.getByText('Delete (1)'));

    await waitFor(() => expect(view.getByText(/Remove 1 photo reference\?/)).toBeTruthy());
    await fireEvent.press(view.getByText('Delete', { exact: true }));

    await waitFor(() => expect(mocks.removePhotoRefs).toHaveBeenCalledWith([{ transactionId: 2, uri: DATA_2 }]));
    expect(mocks.removePhotoUris).not.toHaveBeenCalled();
    expect(getAppStub().refresh).toHaveBeenCalledTimes(1);
  });

  it('shows shared owners, opens the owners sheet and navigates to the owner transaction', async () => {
    mocks.listWithPhotos.mockResolvedValue([
      makeTransaction(1, 3, 'Weekly shop', '2026-12-29 10:00:00', [DATA_1]),
      makeTransaction(2, 3, 'Lunch box', '2026-12-28 10:00:00', [DATA_1]),
    ]);
    const view = await renderScreen();
    await waitFor(() => expect(view.getAllByText('Also in Lunch box').length).toBeGreaterThan(0));

    expect(view.getAllByText('Also in Weekly shop').length).toBeGreaterThan(0);
    expect(view.getAllByText('2').length).toBeGreaterThan(0);
    const caption = view.getAllByText('Also in Lunch box')[0];
    expect(caption.props.numberOfLines).toBe(3);

    await fireEvent.press(caption);
    expect(view.getByText(/Used in/)).toBeTruthy();
    const ownerRow = view.getByRole('button', { name: 'Groceries, Lunch box' });
    await fireEvent.press(ownerRow);
    expect(nav.navigate).toHaveBeenCalledWith('TransactionDetails', { transactionId: 2 });
  });

  it('selects and deletes a single reference while keeping the shared file for the other owner', async () => {
    mocks.listWithPhotos.mockResolvedValue([
      makeTransaction(1, 3, 'Weekly shop', '2026-12-29 10:00:00', [DATA_1]),
      makeTransaction(2, 3, 'Lunch box', '2026-12-28 10:00:00', [DATA_1]),
    ]);
    const view = await renderScreen();
    await waitFor(() => expect(view.getAllByText('Also in Lunch box').length).toBeGreaterThan(0));

    await fireEvent.press(view.getByRole('button', { name: 'Enter select mode' }));
    await waitFor(() => expect(view.getByText('Select all photos')).toBeTruthy());
    const checkboxes = view.getAllByRole('checkbox');
    // Select-all row is first; then one checkbox per visible photo reference.
    expect(checkboxes).toHaveLength(3);
    await fireEvent.press(checkboxes[1]);
    expect(view.getByText('Delete (1)')).toBeTruthy();
    await fireEvent.press(view.getByText('Delete (1)'));
    await waitFor(() => expect(view.getByText(/Remove 1 photo reference\?/)).toBeTruthy());
    expect(view.getByText('The selected references are removed from their transactions. Files still used by another transaction are kept.')).toBeTruthy();
    await fireEvent.press(view.getByText('Delete', { exact: true }));

    await waitFor(() => expect(mocks.removePhotoRefs).toHaveBeenCalledWith([
      expect.objectContaining({ uri: DATA_1 }),
    ]));
  });

  it('select all covers every visible reference including a shared photo under two transactions', async () => {
    mocks.listWithPhotos.mockResolvedValue([
      makeTransaction(1, 3, 'Weekly shop', '2026-12-29 10:00:00', [DATA_1]),
      makeTransaction(2, 3, 'Lunch box', '2026-12-28 10:00:00', [DATA_1]),
    ]);
    const view = await renderScreen();
    await waitFor(() => expect(view.getAllByText('Also in Lunch box').length).toBeGreaterThan(0));

    await fireEvent.press(view.getByRole('button', { name: 'Enter select mode' }));
    await waitFor(() => expect(view.getByText('2 photos')).toBeTruthy());
    await fireEvent.press(view.getAllByRole('checkbox')[0]);
    expect(view.getByText('Delete (2)')).toBeTruthy();
    await fireEvent.press(view.getByText('Delete (2)'));
    await fireEvent.press(view.getByText('Delete', { exact: true }));

    await waitFor(() => expect(mocks.removePhotoRefs).toHaveBeenCalledWith([
      { transactionId: 1, uri: DATA_1 },
      { transactionId: 2, uri: DATA_1 },
    ]));
  });

  it('opens the viewer from a photo tile and navigates from headers', async () => {
    const view = await renderScreen();
    await waitFor(() => expect(view.getByText('Weekly shop')).toBeTruthy());

    await fireEvent.press(view.getByRole('button', { name: 'Weekly shop' }));
    expect(nav.navigate).toHaveBeenCalledWith('TransactionDetails', { transactionId: 1 });

    await fireEvent.press(view.getByRole('button', { name: 'Groceries' }));
    expect(nav.navigate).toHaveBeenCalledWith('Transactions', { categoryId: 3 });

    await fireEvent.press(view.getAllByLabelText('Photo, 3 B')[0]);
    expect(view.getByLabelText('Close')).toBeTruthy();
    await fireEvent.press(view.getByLabelText('Close'));
  });

  it('does not navigate from cards or headers in select mode', async () => {
    const view = await renderScreen();
    await waitFor(() => expect(view.getByText('Weekly shop')).toBeTruthy());

    await fireEvent.press(view.getByRole('button', { name: 'Enter select mode' }));
    await waitFor(() => expect(view.getByText('Select all photos')).toBeTruthy());
    await fireEvent.press(view.getByRole('button', { name: 'Weekly shop' }));
    await fireEvent.press(view.getByRole('button', { name: 'Groceries' }));
    expect(nav.navigate).not.toHaveBeenCalled();
  });

  it('shows a retry state when the library fails to load', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.listWithPhotos.mockRejectedValueOnce(new Error('boom')).mockResolvedValue(transactions);
    const view = await renderScreen();

    await waitFor(() => expect(view.getByText('Try again')).toBeTruthy());
    await fireEvent.press(view.getByText('Try again'));
    await waitFor(() => expect(view.getByText('Weekly shop')).toBeTruthy());
    consoleErrorSpy.mockRestore();
  });
});
