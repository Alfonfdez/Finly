import { describe, expect, it, beforeEach } from 'vitest';
import { render } from '@testing-library/react-native';
import ModalTitle from '../../src/components/ModalTitle';
import { resetStub } from './helpers/configStub';

describe('ModalTitle', () => {
  beforeEach(() => {
    resetStub();
  });

  it('exposes a clean heading label with an icon', async () => {
    const view = await render(<ModalTitle title="Select categories" icon="grid-outline" />);

    const title = view.getByLabelText('Select categories');
    expect(title.props.accessibilityRole).toBe('header');
    expect(title.props.accessibilityLabel).toBe('Select categories');
  });

  it('exposes the label without an icon', async () => {
    const view = await render(<ModalTitle title="Import data?" align="left" />);

    expect(view.getByLabelText('Import data?').props.accessibilityLabel).toBe('Import data?');
  });
});
