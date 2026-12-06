import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render } from '@testing-library/react-native';
import HeaderMenuButton from '../../src/components/HeaderMenuButton';
import { resetStub, setConfig } from './helpers/configStub';

vi.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ dispatch: vi.fn() }),
  DrawerActions: { openDrawer: () => ({ type: 'OPEN_DRAWER' }) },
}));

describe('HeaderMenuButton', () => {
  beforeEach(() => {
    resetStub();
  });

  it('relabels the drawer button when the language changes at runtime', async () => {
    const view = await render(<HeaderMenuButton />);
    expect(view.getByRole('button', { name: 'Open menu' })).toBeTruthy();

    setConfig({ language: 'es' });

    expect(view.getByRole('button', { name: 'Abrir menú' })).toBeTruthy();
  });
});
