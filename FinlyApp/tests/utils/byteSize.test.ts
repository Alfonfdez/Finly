import { describe, it, expect } from 'vitest';
import {
  BACKUP_JSON_OVERHEAD_BYTES,
  BACKUP_PHOTO_ENTRY_OVERHEAD_BYTES,
  base64DecodedBytes,
  base64EncodedBytes,
  estimateBackupBytes,
  utf8ByteLength,
} from '../../src/utils/byteSize';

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
