import { useCallback, useEffect, useRef, useState, type ForwardedRef } from 'react';
import type { TextInput } from 'react-native';
import { useDebouncedCallback } from './useDebouncedCallback';
import { transactionRepository } from '../database';
import { DEBOUNCE_MS, MIN_COMMENT_SUGGESTION_LENGTH } from '../constants/types';
import { isWeb } from '../utils/platform';
import { ERROR_PREFIXES, logError, showErrorAlert } from '../utils/errors';

export interface SuggestionWebPressProps {
  onMouseDown?: (event: { preventDefault?: () => void }) => void;
  onPointerDown?: (event: { preventDefault?: () => void }) => void;
}

interface Options {
  comment: string;
  onChange: (text: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  ref?: ForwardedRef<TextInput>;
}

export function useCommentSuggestions({ comment, onChange, onFocus, onBlur, ref }: Options) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [focused, setFocused] = useState(false);
  const skipNextSearch = useRef(false);
  const isPressingSuggestion = useRef(false);
  const refocusingInput = useRef(false);
  const focusedRef = useRef(false);
  const searchId = useRef(0);
  const refocusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const localInputRef = useRef<TextInput>(null);

  const setInputRef = useCallback((node: TextInput | null) => {
    localInputRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) (ref as { current: TextInput | null }).current = node;
  }, [ref]);

  const searchComments = useCallback(async (value: string) => {
    const id = ++searchId.current;
    try {
      const results = await transactionRepository.searchComments(value);
      if (id !== searchId.current || !focusedRef.current) return;
      setSuggestions(results);
    } catch (error) {
      if (id !== searchId.current || !focusedRef.current) return;
      logError(ERROR_PREFIXES.commentsLoad, error);
      setSuggestions([]);
      showErrorAlert();
    }
  }, []);

  const debouncedSearch = useDebouncedCallback(searchComments, DEBOUNCE_MS);

  useEffect(() => {
    if (!focused) {
      debouncedSearch.cancel();
      searchId.current += 1;
      setSuggestions([]);
      return;
    }
    if (skipNextSearch.current) {
      skipNextSearch.current = false;
      return;
    }
    if (comment.trim().length < MIN_COMMENT_SUGGESTION_LENGTH) {
      debouncedSearch.cancel();
      searchId.current += 1;
      setSuggestions([]);
      return;
    }
    // Invalidate an in-flight search for the previous text so its result cannot
    // land while the new debounce is still waiting.
    searchId.current += 1;
    debouncedSearch(comment.trim());
  }, [comment, debouncedSearch, focused]);

  useEffect(() => () => {
    if (refocusTimer.current != null) clearTimeout(refocusTimer.current);
    debouncedSearch.cancel();
    searchId.current += 1;
  }, [debouncedSearch]);

  const commitBlur = useCallback(() => {
    refocusingInput.current = false;
    focusedRef.current = false;
    debouncedSearch.cancel();
    searchId.current += 1;
    setSuggestions([]);
    setFocused(false);
    onBlur?.();
  }, [debouncedSearch, onBlur]);

  const handleSelectSuggestion = useCallback((text: string) => {
    skipNextSearch.current = true;
    isPressingSuggestion.current = false;
    refocusingInput.current = true;
    debouncedSearch.cancel();
    searchId.current += 1;
    onChange(text);
    setSuggestions([]);
    // Tapping a suggestion can blur the input on web. Refocus on the next task so the
    // browser's own focus change has settled, keeping the keyboard open for editing.
    if (refocusTimer.current != null) clearTimeout(refocusTimer.current);
    refocusTimer.current = setTimeout(() => {
      refocusTimer.current = null;
      const input = localInputRef.current;
      if (input) {
        input.focus();
        refocusingInput.current = false;
        return;
      }
      commitBlur();
    }, 0);
  }, [debouncedSearch, onChange, commitBlur]);

  const handleFocus = useCallback(() => {
    focusedRef.current = true;
    setFocused(true);
    onFocus?.();
  }, [onFocus]);

  const handleBlur = useCallback(() => {
    if (isPressingSuggestion.current || refocusingInput.current) return;
    commitBlur();
  }, [commitBlur]);

  const handleSuggestionPressIn = useCallback(() => {
    isPressingSuggestion.current = true;
  }, []);

  const handleSuggestionPressOut = useCallback(() => {
    isPressingSuggestion.current = false;
  }, []);

  // On web, a mousedown on the suggestion would blur the input before onPress runs and
  // unmount the row. Prevent that default focus change; native keeps using onPressIn.
  const webSuggestionPressProps: SuggestionWebPressProps = isWeb
    ? {
      onMouseDown: (event: { preventDefault?: () => void }) => {
        event.preventDefault?.();
        isPressingSuggestion.current = true;
      },
      onPointerDown: (event: { preventDefault?: () => void }) => {
        event.preventDefault?.();
        isPressingSuggestion.current = true;
      },
    }
    : {};

  return {
    suggestions,
    setInputRef,
    handleFocus,
    handleBlur,
    handleSelectSuggestion,
    handleSuggestionPressIn,
    handleSuggestionPressOut,
    webSuggestionPressProps,
  };
}
