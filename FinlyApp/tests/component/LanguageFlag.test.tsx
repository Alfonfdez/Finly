import { describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { render } from '@testing-library/react-native';
import { StyleSheet, Text } from 'react-native';
import LanguageFlag from '../../src/components/flags/LanguageFlag';
import { LANGUAGES } from '../../src/utils/language';

const { platform } = vi.hoisted(() => ({
  platform: { isWeb: false, isNative: true },
}));

vi.mock('../../src/utils/platform', () => platform);

vi.mock('react-native-svg', () => {
  const Svg = ({ children, width, height }: { children?: ReactNode; width?: number; height?: number }) => (
    <><Text>{`${width}x${height}`}</Text>{children}</>
  );
  return {
    __esModule: true,
    default: Svg,
    Svg,
    Rect: () => null,
    Line: () => null,
  };
});

describe('LanguageFlag', () => {
  it('renders a flag for every supported language on web', async () => {
    platform.isWeb = true;
    platform.isNative = false;
    const view = await render(
      <>
        {Object.values(LANGUAGES).map(code => <LanguageFlag key={code} code={code} size={20} />)}
      </>,
    );
    expect(view.toJSON()).toBeTruthy();
    expect(view.queryByText('\u{1F1EA}\u{1F1F8}')).toBeNull();
  });

  it('passes the requested size to web SVG flags', async () => {
    platform.isWeb = true;
    platform.isNative = false;
    const view = await render(<LanguageFlag code={LANGUAGES.en} size={22} />);
    expect(view.getByText(/22x16\.5/)).toBeTruthy();
  });

  it('uses emoji for non-SVG languages on native and forwards the size', async () => {
    platform.isWeb = false;
    platform.isNative = true;
    const view = await render(<LanguageFlag code={LANGUAGES.es} size={22} />);
    const emoji = view.getByText('\u{1F1EA}\u{1F1F8}');
    expect(StyleSheet.flatten(emoji.props.style).fontSize).toBe(22);
  });

  it('keeps SVG flags for Catalan, Galician and Basque on native', async () => {
    platform.isWeb = false;
    platform.isNative = true;
    const view = await render(
      <>
        <LanguageFlag code={LANGUAGES.ca} />
        <LanguageFlag code={LANGUAGES.gl} />
        <LanguageFlag code={LANGUAGES.eu} />
      </>,
    );
    expect(view.queryByText('\u{1F1F5}\u{1F1F8}')).toBeNull();
    expect(view.toJSON()).toBeTruthy();
  });
});
