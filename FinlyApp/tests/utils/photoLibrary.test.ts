import { describe, it, expect, afterEach } from 'vitest';
import { backupPercent, nonMissingPhotoCount, type PhotoCategoryGroup } from '../../src/utils/photoLibrary';
import { buildPhotoLibraryView } from '../../src/utils/photoLibraryView';
import { buildPhotoLibrary, dataUriBytes, uniquePhotoTotals } from '../../src/utils/photoLibraryBuild';
import { filterPhotoLibrary, missingPhotoUris, photoRefKey, visiblePhotoRefs } from '../../src/utils/photoQueries';
import { resolvePhotoSummaryProgress } from '../../src/utils/photoSummary';
import { BACKUP_FILL_SLIVER_PERCENT, BACKUP_WARN_PERCENT, BACKUP_DANGER_PERCENT, MAX_BACKUP_BYTES } from '../../src/constants/types';
import { estimateBackupBytes } from '../../src/utils/byteSize';
import { setLanguage } from '../../src/i18n';

const DATA_1 = 'data:image/jpeg;base64,QUJD';
const DATA_2 = 'data:image/png;base64,REVGRA==';
const FILE_1 = 'file:///doc/photos/photo_1_0.jpg';
const MISSING_FILE = 'file:///doc/photos/photo_9_0.jpg';

const categories = [
  { id: 3, name: 'Groceries', icon: 'cart', color: '#22D3EE', type: 'expense' as const },
  { id: 19, name: 'Restaurants', icon: 'restaurant', color: '#FB923C', type: 'expense' as const },
  { id: 1, name: 'Salary', icon: 'cash', color: '#34D399', type: 'income' as const },
];

const transactions = [
  {
    id: 10, category_id: 3, description: 'Weekly shop', type: 'expense' as const,
    amount: 42.5, date: '2026-12-29 10:00:00', photo: JSON.stringify([DATA_1, DATA_2]),
  },
  {
    id: 11, category_id: 3, description: null, type: 'expense' as const,
    amount: 10, date: '2026-12-30 10:00:00', photo: JSON.stringify([DATA_1]),
  },
  {
    id: 12, category_id: 19, description: 'Dinner', type: 'expense' as const,
    amount: 30, date: '2026-12-28 10:00:00', photo: JSON.stringify([FILE_1, MISSING_FILE]),
  },
  {
    id: 13, category_id: 1, description: null, type: 'income' as const,
    amount: 1000, date: '2026-12-27 10:00:00', photo: null,
  },
];

describe('photoLibrary build', () => {
  afterEach(() => setLanguage('en'));

  it('groups by category then transaction and sorts newest first', () => {
    const library = buildPhotoLibrary({ transactions, categories, files: [], web: true, baseBytes: 5000 });

    expect(library.groups.map(group => group.id)).toEqual([3, 19]);
    expect(library.groups[0].transactions.map(tx => tx.id)).toEqual([11, 10]);
    expect(library.groups[1].transactions[0].id).toBe(12);
    expect(library.groups[0].name).toBe('Groceries');
  });

  it('sorts category groups by their localized display name', () => {
    setLanguage('es');
    const localizedCategories = [
      { id: 40, name: 'Bebida', icon: 'cup', color: '#fff', type: 'expense' as const },
      { id: 3, name: 'Groceries', icon: 'cart', color: '#22D3EE', type: 'expense' as const },
    ];
    const localizedTransactions = [
      { id: 1, category_id: 40, description: null, type: 'expense' as const, amount: 5, date: '2026-12-28 10:00:00', photo: JSON.stringify([DATA_1]) },
      { id: 2, category_id: 3, description: null, type: 'expense' as const, amount: 10, date: '2026-12-27 10:00:00', photo: JSON.stringify([DATA_2]) },
    ];
    const library = buildPhotoLibrary({
      transactions: localizedTransactions,
      categories: localizedCategories,
      files: [],
      web: true,
      baseBytes: 0,
    });

    expect(library.groups.map(group => group.id)).toEqual([3, 40]);
  });

  it('computes per-photo, per-group and summary sizes with distinct URIs', () => {
    const files = [
      { name: 'photo_1_0.jpg', size: 1000 },
      { name: 'photo_2_0.jpg', size: 2000 },
      { name: 'orphan.jpg', size: 300 },
    ];
    const library = buildPhotoLibrary({ transactions, categories, files, web: false, baseBytes: 5000 });

    const groceries = library.groups[0];
    expect(groceries.transactions[0].photos[0]).toMatchObject({
      uri: DATA_1, bytes: 3, missing: false, sharedWith: 2,
    });
    expect(groceries.transactions[0].photos[0].owners).toEqual([
      { categoryId: 3, categoryName: 'Groceries', transactionId: 10, description: 'Weekly shop' },
      { categoryId: 3, categoryName: 'Groceries', transactionId: 11, description: null },
    ]);
    expect(groceries.transactions[1].photos[1].bytes).toBe(dataUriBytes(DATA_2));
    expect(groceries.transactions[1].photos[0].uri).toBe(DATA_1);
    // Shared URI DATA_1 counts once in the group total.
    expect(groceries.photoCount).toBe(2);
    expect(groceries.bytes).toBe(3 + dataUriBytes(DATA_2));

    const restaurants = library.groups[1];
    expect(restaurants.transactions[0].photos).toEqual([
      {
        uri: FILE_1, bytes: 1000, missing: false, sharedWith: 1,
        owners: [{ categoryId: 19, categoryName: 'Restaurants', transactionId: 12, description: 'Dinner' }],
      },
      {
        uri: MISSING_FILE, bytes: 0, missing: true, sharedWith: 1,
        owners: [{ categoryId: 19, categoryName: 'Restaurants', transactionId: 12, description: 'Dinner' }],
      },
    ]);
    expect(restaurants.photoCount).toBe(1);
    expect(restaurants.bytes).toBe(1000);

    const summary = library.summary;
    expect(summary.photoCount).toBe(3);
    expect(summary.missingCount).toBe(1);
    expect(summary.bytes).toBe(3 + dataUriBytes(DATA_2) + 1000);
    expect(summary.storedBytes).toBe(3300);
    expect(summary.unlinkedBytes).toBe(3300 - summary.bytes);
    expect(summary.backupEstimate).toBe(estimateBackupBytes(5000, files));
  });

  it('counts a shared content-addressed file once across transactions and categories', () => {
    const sharedName = `photo_${'f'.repeat(64)}.jpg`;
    const sharedUri = `file:///doc/photos/${sharedName}`;
    const sharedTransactions = [
      { id: 1, category_id: 3, description: 'A', type: 'expense' as const, amount: 1, date: '2026-12-30 10:00:00', photo: JSON.stringify([sharedUri]) },
      { id: 2, category_id: 19, description: 'B', type: 'expense' as const, amount: 1, date: '2026-12-29 10:00:00', photo: JSON.stringify([sharedUri]) },
    ];
    const library = buildPhotoLibrary({
      transactions: sharedTransactions,
      categories,
      files: [{ name: sharedName, size: 1234 }],
      web: false,
      baseBytes: 100,
    });

    expect(library.groups.map(group => group.photoCount)).toEqual([1, 1]);
    expect(library.groups.map(group => group.bytes)).toEqual([1234, 1234]);
    expect(library.summary.photoCount).toBe(1);
    expect(library.summary.bytes).toBe(1234);
    expect(library.summary.storedBytes).toBe(1234);
    expect(library.summary.unlinkedBytes).toBe(0);
    const shared = library.groups[0].transactions[0].photos[0];
    expect(shared.sharedWith).toBe(2);
    expect(shared.owners.map(owner => owner.transactionId)).toEqual([1, 2]);
    expect(shared.owners.map(owner => owner.categoryName)).toEqual(['Groceries', 'Restaurants']);
  });

  it('lists a shared URI owner once per transaction and ignores unknown categories', () => {
    const sharedName = `photo_${'e'.repeat(64)}.jpg`;
    const sharedUri = `file:///doc/photos/${sharedName}`;
    const library = buildPhotoLibrary({
      transactions: [
        {
          id: 1, category_id: 3, description: 'Twice', type: 'expense' as const, amount: 1,
          date: '2026-12-30 10:00:00', photo: JSON.stringify([sharedUri, sharedUri]),
        },
        {
          id: 2, category_id: 99, description: 'Hidden', type: 'expense' as const, amount: 1,
          date: '2026-12-29 10:00:00', photo: JSON.stringify([sharedUri]),
        },
      ],
      categories,
      files: [{ name: sharedName, size: 10 }],
      web: false,
    });

    expect(library.groups[0].transactions[0].photos[0].owners).toHaveLength(1);
    expect(library.groups[0].transactions[0].photos[0].sharedWith).toBe(1);
  });

  it('treats legacy file references as missing on web and includes encoded data in the web estimate', () => {
    const library = buildPhotoLibrary({ transactions, categories, files: [{ name: 'photo_1_0.jpg', size: 1000 }], web: true, baseBytes: 5000 });
    expect(library.groups[1].transactions[0].photos.every(photo => photo.missing)).toBe(true);
    expect(library.summary.missingCount).toBe(2);
    expect(library.summary.storedBytes).toBe(library.summary.bytes);
    expect(library.summary.unlinkedBytes).toBe(0);
    expect(library.summary.backupEstimate).toBe(estimateBackupBytes(5000, []));
  });

  it('counts non-missing photos and handles empty input', () => {
    const library = buildPhotoLibrary({ transactions: [], categories, files: [], web: false, baseBytes: 0 });
    expect(library.groups).toEqual([]);
    expect(library.summary).toEqual({
      photoCount: 0, bytes: 0, missingCount: 0, storedBytes: 0, unlinkedBytes: 0, backupEstimate: 4096,
    });
    const entry = (uri: string, bytes: number, missing: boolean) => ({ uri, bytes, missing, sharedWith: 1, owners: [] });
    expect(nonMissingPhotoCount([entry(DATA_1, 1, false), entry(MISSING_FILE, 0, true)])).toBe(1);
    expect(uniquePhotoTotals([
      entry(DATA_1, 5, false),
      entry(DATA_1, 5, false),
      entry(MISSING_FILE, 0, true),
    ])).toEqual({ bytes: 5, photoCount: 1 });
  });

  it('skips transactions without photos or unknown categories and tolerates malformed photo JSON', () => {
    const library = buildPhotoLibrary({
      transactions: [
        ...transactions,
        { id: 20, category_id: 99, description: 'Orphan category', type: 'expense' as const, amount: 1, date: '2026-12-31 10:00:00', photo: JSON.stringify([DATA_1]) },
        { id: 21, category_id: 3, description: 'Bad photo field', type: 'expense' as const, amount: 1, date: '2026-12-31 10:00:00', photo: 'not-json' },
      ],
      categories,
      files: [],
      web: true,
      baseBytes: 0,
    });
    // A legacy bare URI is read as a single photo instead of throwing.
    expect(library.groups[0].transactions.some(tx => tx.id === 21)).toBe(true);
    expect(library.groups.some(group => group.id === 99)).toBe(false);
  });
});

describe('photoLibrary queries and view', () => {
  const library = buildPhotoLibrary({
    transactions,
    categories,
    files: [{ name: 'photo_1_0.jpg', size: 1000 }],
    web: false,
    baseBytes: 5000,
  });
  const categoryNameFor = (group: PhotoCategoryGroup) => group.name;

  it('filters by localized category name or transaction comment, accent-insensitively', () => {
    const byCategory = filterPhotoLibrary(library.groups, 'groc', false, categoryNameFor);
    expect(byCategory.map(group => group.id)).toEqual([3]);
    expect(byCategory[0].transactions).toHaveLength(2);

    const byComment = filterPhotoLibrary(library.groups, 'weekly', false, categoryNameFor);
    expect(byComment.map(group => group.id)).toEqual([3]);
    expect(byComment[0].transactions.map(tx => tx.id)).toEqual([10]);

    // Multi-term query spans category and comment fields.
    const multi = filterPhotoLibrary(library.groups, 'groceries weekly', false, categoryNameFor);
    expect(multi.flatMap(group => group.transactions.map(tx => tx.id))).toEqual([10]);
  });

  it('keeps only missing references when missingOnly is active', () => {
    const missing = filterPhotoLibrary(library.groups, '', true, categoryNameFor);
    expect(missing.map(group => group.id)).toEqual([19]);
    expect(missing[0].transactions[0].photos).toEqual([{
      uri: MISSING_FILE, bytes: 0, missing: true, sharedWith: 1,
      owners: [{ categoryId: 19, categoryName: 'Restaurants', transactionId: 12, description: 'Dinner' }],
    }]);
    expect(missing[0].photoCount).toBe(0);
    expect(missing[0].bytes).toBe(0);
    expect(filterPhotoLibrary(library.groups, 'dinner', false, categoryNameFor)[0].transactions[0].id).toBe(12);
  });

  it('derives visible selectable references and missing URIs', () => {
    const refs = visiblePhotoRefs(library.groups);
    expect(refs).toEqual([
      { transactionId: 11, uri: DATA_1 },
      { transactionId: 10, uri: DATA_1 },
      { transactionId: 10, uri: DATA_2 },
      { transactionId: 12, uri: FILE_1 },
    ]);
    expect(refs.map(photoRefKey)).toEqual([
      `11:${DATA_1}`, `10:${DATA_1}`, `10:${DATA_2}`, `12:${FILE_1}`,
    ]);
    expect(missingPhotoUris(library.groups)).toEqual([MISSING_FILE]);
    const view = buildPhotoLibraryView({ library, query: 'dinner', missingOnly: false, categoryNameFor });
    expect(view.summary).toBe(library.summary);
    expect(view.photoCount).toBe(3);
    expect(view.missingCount).toBe(1);
    expect(view.visibleGroups.map(group => group.id)).toEqual([19]);
    expect(view.visibleKeys).toEqual([`12:${FILE_1}`]);
    expect(view.refsByKey.get(`12:${FILE_1}`)).toEqual({ transactionId: 12, uri: FILE_1 });
    // Missing references are collected from the whole library, not only filtered groups.
    expect(view.missingUris).toEqual([MISSING_FILE]);
    const empty = buildPhotoLibraryView({ library: null, query: '', missingOnly: false, categoryNameFor });
    expect(empty).toEqual({
      summary: undefined, photoCount: 0, missingCount: 0, visibleGroups: [],
      visibleKeys: [], refsByKey: new Map(), missingUris: [],
    });
  });

  it('selects the same URI independently under each transaction', () => {
    const sharedGroup = {
      id: 3,
      name: 'Groceries',
      icon: 'cart',
      color: '#22D3EE',
      type: 'expense' as const,
      bytes: 3,
      photoCount: 1,
      transactions: [1, 2].map(id => ({
        id,
        categoryId: 3,
        description: `tx ${id}`,
        type: 'expense' as const,
        amount: 1,
        date: '2026-12-30 10:00:00',
        bytes: 3,
        photos: [{
          uri: DATA_1, bytes: 3, missing: false, sharedWith: 2,
          owners: [
            { categoryId: 3, categoryName: 'Groceries', transactionId: 1, description: 'tx 1' },
            { categoryId: 3, categoryName: 'Groceries', transactionId: 2, description: 'tx 2' },
          ],
        }],
      })),
    };
    const refs = visiblePhotoRefs([sharedGroup]);
    expect(refs).toHaveLength(2);
    expect(new Set(refs.map(photoRefKey)).size).toBe(2);
  });
});

describe('photo summary progress', () => {
  it('clamps backup percentages', () => {
    expect(backupPercent(0)).toBe(0);
    expect(backupPercent(MAX_BACKUP_BYTES / 2)).toBe(50);
    expect(backupPercent(MAX_BACKUP_BYTES)).toBe(100);
    expect(backupPercent(MAX_BACKUP_BYTES * 2)).toBe(100);
    expect(backupPercent(-1)).toBe(0);
    expect(backupPercent(100, 0)).toBe(0);
    expect(backupPercent(Number.NaN)).toBe(0);
  });

  it('uses a 1% sliver, 80% warning and 95% danger thresholds', () => {
    expect(resolvePhotoSummaryProgress(undefined)).toEqual({
      photoCount: 0, percent: 0, fillPercent: 0, tone: 'primary',
    });
    expect(resolvePhotoSummaryProgress({ photoCount: 0, backupEstimate: MAX_BACKUP_BYTES })).toEqual({
      photoCount: 0, percent: 100, fillPercent: 0, tone: 'danger',
    });
    expect(resolvePhotoSummaryProgress({ photoCount: 2, backupEstimate: 1 })).toEqual({
      photoCount: 2, percent: 0, fillPercent: BACKUP_FILL_SLIVER_PERCENT, tone: 'primary',
    });
    expect(resolvePhotoSummaryProgress({
      photoCount: 1, backupEstimate: Math.ceil(MAX_BACKUP_BYTES * (BACKUP_WARN_PERCENT / 100)),
    })).toMatchObject({ tone: 'warning', percent: BACKUP_WARN_PERCENT });
    expect(resolvePhotoSummaryProgress({
      photoCount: 1, backupEstimate: Math.ceil(MAX_BACKUP_BYTES * (BACKUP_DANGER_PERCENT / 100)),
    })).toMatchObject({ tone: 'danger', percent: BACKUP_DANGER_PERCENT });
  });
});
