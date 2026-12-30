import { useCallback, useRef } from 'react';
import type { ScrollView } from 'react-native';
import { useKeyboardReveal, type RevealAction } from './useKeyboardReveal';
import { isWeb } from '../utils/platform';
import { SPACING } from '../constants/spacing';

type ScrollViewRef = { current: ScrollView | null };

/**
 * Keyboard reveal wiring for the transaction form: the comment field scrolls to the
 * end, and the recurring name brings its section header to the top of the scroll view.
 */
export function useTransactionFormReveal(scrollRef: ScrollViewRef, markNameTouched: () => void) {
  const repeatSectionY = useRef(0);
  const handleRepeatSectionLayout = useCallback((y: number) => { repeatSectionY.current = y; }, []);
  const revealRepeatName = useCallback<RevealAction>((ref) => {
    if (isWeb) return;
    ref.current?.scrollTo({ y: Math.max(0, repeatSectionY.current + SPACING.lg), animated: true });
  }, []);
  const {
    onBottomFieldFocus,
    onBottomFieldBlur,
    onScrollLayout,
  } = useKeyboardReveal(scrollRef);
  const {
    onBottomFieldFocus: onNameFocus,
    onBottomFieldBlur: onNameBlur,
    onScrollLayout: onNameScrollLayout,
  } = useKeyboardReveal(scrollRef, revealRepeatName);
  const handleRepeatNameBlur = useCallback(() => {
    onNameBlur();
    markNameTouched();
  }, [onNameBlur, markNameTouched]);
  const handleScrollLayout = useCallback(() => {
    onScrollLayout();
    onNameScrollLayout();
  }, [onScrollLayout, onNameScrollLayout]);

  return {
    onBottomFieldFocus,
    onBottomFieldBlur,
    handleRepeatSectionLayout,
    onNameFocus,
    handleRepeatNameBlur,
    handleScrollLayout,
  };
}
