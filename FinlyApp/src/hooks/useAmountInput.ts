import { useState } from 'react';
import { useConfig } from '../context/ConfigContext';
import { parseAmountInput, formatAmountDisplay, parseAmountValue } from '../utils/amountInput';

interface Options {
  raw: string;
  onChangeRaw: (raw: string) => void;
  allowNegative?: boolean;
}

export function useAmountInput({ raw, onChangeRaw, allowNegative = false }: Options) {
  const { config } = useConfig();
  const [focused, setFocused] = useState(false);

  const displayAmount = formatAmountDisplay(raw, config.decimalSeparator);
  const isNegative = raw.startsWith('-');
  const numericValue = parseAmountValue(raw);
  const canToggleSign = allowNegative && numericValue !== null && numericValue !== 0;
  const showError = raw.length > 0 && raw !== '-' && numericValue === null;

  const toggleSign = () => {
    if (!canToggleSign) return;
    onChangeRaw(isNegative ? raw.slice(1) : `-${raw}`);
  };

  const handleChangeText = (text: string) => {
    const clean = parseAmountInput(text, allowNegative);
    if (clean === null) return;
    onChangeRaw(clean);
  };

  const handleFocus = () => setFocused(true);

  const handleBlur = () => {
    setFocused(false);
    // A zero balance has no meaningful negative representation.
    if (allowNegative && raw.startsWith('-') && parseAmountValue(raw) === 0) {
      onChangeRaw('0');
    }
  };

  return {
    focused,
    displayAmount,
    isNegative,
    canToggleSign,
    showError,
    toggleSign,
    handleChangeText,
    handleFocus,
    handleBlur,
  };
}
