import { describe, it, expect } from 'vitest';
import {
  BACKUP_JSON_OVERHEAD_BYTES,
  BACKUP_PHOTO_ENTRY_OVERHEAD_BYTES,
  base64DecodedBytes,
  base64EncodedBytes,
  estimateBackupBytes,
  estimateBackupSnapshotBaseBytes,
  jsonEscapedByteLength,
  utf8ByteLength,
} from '../../src/utils/byteSize';

function placeholderSnapshot<T extends { data: { transactions: { photo: string | null }[] } }>(snapshot: T): T {
  return {
    ...snapshot,
    data: {
      ...snapshot.data,
      transactions: snapshot.data.transactions.map(tx => ({ ...tx, photo: tx.photo ? '' : null })),
    },
  };
}

describe('byteSize', () => {
  it('counts UTF-8 bytes, not UTF-16 code units', () => {
    expect(utf8ByteLength('abc')).toBe(3);
    expect(utf8ByteLength('á')).toBe(2);
    expect(utf8ByteLength('€')).toBe(3);
    expect(utf8ByteLength('😀')).toBe(4);
    expect(utf8ByteLength('')).toBe(0);
  });

  it('derives base64 encoded length from byte groups', () => {
    expect(base64EncodedBytes(0)).toBe(0);
    expect(base64EncodedBytes(1)).toBe(4);
    expect(base64EncodedBytes(3)).toBe(4);
    expect(base64EncodedBytes(4)).toBe(8);
    expect(base64EncodedBytes(-5)).toBe(0);
  });

  it('derives decoded base64 bytes while subtracting padding', () => {
    expect(base64DecodedBytes('')).toBe(0);
    expect(base64DecodedBytes('QQ==')).toBe(1);
    expect(base64DecodedBytes('QUI=')).toBe(2);
    expect(base64DecodedBytes('QUJD')).toBe(3);
  });

  it('measures JSON-escaped byte lengths without allocating the escaped copy', () => {
    expect(jsonEscapedByteLength('abc')).toBe(3);
    expect(jsonEscapedByteLength('a"b')).toBe(4);
    expect(jsonEscapedByteLength('a\\b')).toBe(4);
    expect(jsonEscapedByteLength('a\nb')).toBe(4);
    expect(jsonEscapedByteLength('\u0001')).toBe(6);
    expect(jsonEscapedByteLength('€')).toBe(3);
  });

  it('estimates the backup snapshot base while stripping transaction photo payloads', () => {
    const snapshot = {
      app: 'Finly',
      kind: 'backup',
      formatVersion: 2,
      exportedAt: '2026-12-30T00:00:00.000Z',
      schema: 5,
      data: {
        transactions: [
          { id: 1, photo: null },
          { id: 2, photo: '["data:image/jpeg;base64,QUJD"]' },
          { id: 3, photo: '["file:///doc/photos/photo_1_0.jpg"]' },
        ],
        photos: {},
        config: [{ key: 'language', value: 'en' }],
      },
    };
    const withoutPhotoPayloads = utf8ByteLength(JSON.stringify(placeholderSnapshot(snapshot)));
    const expectedExtra = snapshot.data.transactions.reduce(
      (sum, tx) => sum + (tx.photo ? jsonEscapedByteLength(tx.photo) : 0),
      0,
    );
    expect(estimateBackupSnapshotBaseBytes(snapshot)).toBe(withoutPhotoPayloads + expectedExtra);

    // The estimate counts the full UTF-8 payload length without duplicating it.
    const huge = `["data:image/jpeg;base64,${'A'.repeat(50_000)}"]`;
    const hugeSnapshot = { ...snapshot, data: { ...snapshot.data, transactions: [{ id: 2, photo: huge }] } };
    expect(estimateBackupSnapshotBaseBytes(hugeSnapshot)).toBeGreaterThan(50_000);
  });

  it('estimates the serialized backup size from the base plus embedded photos', () => {
    const files = [
      { name: 'photo_1_0.jpg', size: 3 },
      { name: 'photo_2_0.jpg', size: 4 },
    ];
    const estimate = estimateBackupBytes(1000, files);
    expect(estimate).toBe(
      1000
      + BACKUP_JSON_OVERHEAD_BYTES
      + files[0].name.length + BACKUP_PHOTO_ENTRY_OVERHEAD_BYTES + 4
      + files[1].name.length + BACKUP_PHOTO_ENTRY_OVERHEAD_BYTES + 8,
    );
    expect(estimateBackupBytes(500, [])).toBe(500 + BACKUP_JSON_OVERHEAD_BYTES);
  });
});
