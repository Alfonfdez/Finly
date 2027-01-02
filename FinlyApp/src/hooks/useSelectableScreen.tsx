import type { ReactNode } from 'react';
import { useRef, useLayoutEffect } from 'react';
import { View } from 'react-native';
import { HEADER_SPACER_STYLE } from '../constants/layout';
import { isAndroid } from '../utils/platform';
import { useLanguage } from './useLanguage';

interface UseSelectableScreenOptions {
  navigation: { setOptions: (opts: Record<string, unknown>) => void };
  showHeader: boolean;
  selectMode: boolean;
  searchActive: boolean;
  headerRight: () => ReactNode;
}

export function useSelectableScreen({
  navigation,
  showHeader,
  selectMode,
  searchActive,
  headerRight,
}: UseSelectableScreenOptions) {
  const headerRightRef = useRef(headerRight);
  headerRightRef.current = headerRight;
  // The header node reads the latest labels through the ref, but the navigation
  // header only re-renders when setOptions runs: a language change must re-register it.
  const language = useLanguage();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: showHeader
        ? () => headerRightRef.current()
        : isAndroid
          ? () => <View accessible={false} style={HEADER_SPACER_STYLE} />
          : null,
    });
  }, [navigation, showHeader, selectMode, searchActive, language]);

  return undefined;
}
