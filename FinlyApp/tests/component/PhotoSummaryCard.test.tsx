import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render } from '@testing-library/react-native';
import PhotoSummaryCard, { PHOTO_SUMMARY_TEST_IDS } from '../../src/components/photos/PhotoSummaryCard';
import { resetStub, setConfig } from './helpers/configStub';
import { BACKUP_FILL_SLIVER_PERCENT, MAX_BACKUP_BYTES } from '../../src/constants/types';
import { darkColors } from '../../src/constants/themes';
import type { PhotoSummary } from '../../src/utils/photoLibrary';

const summary = (overrides: Partial<PhotoSummary> = {}) => ({
  summary: {
    photoCount: 2,
    bytes: 1536,
    missingCount: 0,
    storedBytes: 1536,
    unlinkedBytes: 0,
    backupEstimate: 1024 * 1024,
    ...overrides,
  },
});

describe('PhotoSummaryCard', () => {
  beforeEach(() => {
    setConfig({ language: 'en' });
  });

  afterEach(() => {
    resetStub();
  });

  it('shows count, local size, backup estimate and the unlinked size when present', async () => {
    const view = await render(<PhotoSummaryCard {...summary({
      unlinkedBytes: 2048, backupEstimate: 2 * 1024 * 1024,
    })} />);

    expect(view.getByText('2 photos')).toBeTruthy();
    expect(view.getByText('2 KB')).toBeTruthy();
    expect(view.getByText(/2,0 MB of 100 MB/)).toBeTruthy();
    expect(view.getByText('Unlinked stored files: 2 KB')).toBeTruthy();
  });

  it('uses the primary tone and a 1% sliver when there are photos', async () => {
    const view = await render(<PhotoSummaryCard {...summary({ backupEstimate: 1 })} />);

    const fill = view.getByTestId(PHOTO_SUMMARY_TEST_IDS.fill);
    expect(fill.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ backgroundColor: darkColors.primary, width: `${BACKUP_FILL_SLIVER_PERCENT}%` }),
      ]),
    );
  });

  it('turns warning at 80% and danger at 95% of the backup cap', async () => {
    const warningView = await render(<PhotoSummaryCard {...summary({
      backupEstimate: MAX_BACKUP_BYTES * 0.8,
    })} />);
    expect(warningView.getByTestId(PHOTO_SUMMARY_TEST_IDS.fill).props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ backgroundColor: darkColors.warning, width: '80%' })]),
    );

    const dangerView = await render(<PhotoSummaryCard {...summary({
      backupEstimate: MAX_BACKUP_BYTES * 0.95,
    })} />);
    expect(dangerView.getByTestId(PHOTO_SUMMARY_TEST_IDS.fill).props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ backgroundColor: darkColors.red, width: '95%' })]),
    );
  });

  it('renders an empty bar for zero photos and hides unlinked when zero', async () => {
    const view = await render(<PhotoSummaryCard {...summary({
      photoCount: 0, bytes: 0, backupEstimate: MAX_BACKUP_BYTES,
    })} />);

    expect(view.getByText('0 photos')).toBeTruthy();
    expect(view.getByTestId(PHOTO_SUMMARY_TEST_IDS.fill).props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ width: '0%' })]),
    );
    expect(view.queryByText(/Unlinked/)).toBeNull();
  });
});
