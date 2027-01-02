import { describe, it, expect, beforeEach } from 'vitest';
import { render } from '@testing-library/react-native';
import CategoryTagChips from '../../src/components/categoryList/CategoryTagChips';
import { resetStub } from './helpers/configStub';
import { MAX_VISIBLE_TAGS } from '../../src/constants/types';

const tags = [
  { tag_id: 1, name: 'Alpha' },
  { tag_id: 2, name: 'Beta' },
  { tag_id: 3, name: 'Gamma' },
  { tag_id: 4, name: 'Delta' },
  { tag_id: 5, name: 'Epsilon' },
  { tag_id: 6, name: 'Zeta' },
  { tag_id: 7, name: 'Eta' },
];

describe('CategoryTagChips', () => {
  beforeEach(() => {
    resetStub();
  });

  it('truncates the already-ordered tag rows to the visible limit', async () => {
    const view = await render(
      <CategoryTagChips tags={tags} expanded={false} onToggleExpand={() => {}} />,
    );

    expect(tags.length).toBeGreaterThan(MAX_VISIBLE_TAGS);
    expect(view.getByText('Alpha')).toBeTruthy();
    expect(view.getByText('Beta')).toBeTruthy();
    expect(view.getByText('Gamma')).toBeTruthy();
    expect(view.queryByText('Delta')).toBeNull();
  });
});
