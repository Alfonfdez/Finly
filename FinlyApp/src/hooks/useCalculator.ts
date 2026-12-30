import { useState, useCallback, useMemo, useRef } from 'react';
import { evaluate } from '../utils/calculator';
import { CALC_KEYS } from '../constants/types';
import { useResetOnOpen } from './useResetOnOpen';

export const CALC_OPERATOR_KEYS = new Set<string>([
  CALC_KEYS.add,
  CALC_KEYS.subtract,
  CALC_KEYS.multiply,
  CALC_KEYS.divide,
]);

export function useCalculator(visible: boolean) {
  const [expression, setExpression] = useState('');
  const [hasError, setHasError] = useState(false);
  const justEvaluated = useRef(false);

  const expressionRef = useRef('');
  expressionRef.current = expression;

  const resetCalculator = useCallback(() => {
    setExpression('');
    setHasError(false);
    justEvaluated.current = false;
  }, []);
  useResetOnOpen(visible, resetCalculator);

  const resultDisplay = useMemo(() => {
    if (!expression) return null;
    const { result, error } = evaluate(expression);
    if (error) return null;
    return result;
  }, [expression]);

  const handleButton = useCallback((btn: string) => {
    if (btn === CALC_KEYS.clear) {
      resetCalculator();
      return;
    }
    if (btn === CALC_KEYS.backspace) {
      setExpression(prev => prev.slice(0, -1));
      setHasError(false);
      justEvaluated.current = false;
      return;
    }
    if (btn === CALC_KEYS.equals) {
      const { result, error } = evaluate(expressionRef.current);
      setHasError(error);
      if (!error && result !== null) {
        setExpression(String(result));
        justEvaluated.current = true;
      } else {
        justEvaluated.current = false;
      }
      return;
    }

    const startsNew = justEvaluated.current && !CALC_OPERATOR_KEYS.has(btn);
    setHasError(false);
    justEvaluated.current = false;
    setExpression(prev => {
      if (startsNew) return btn === CALC_KEYS.decimal ? `0${btn}` : btn;
      const lastChar = prev.slice(-1);
      if (CALC_OPERATOR_KEYS.has(btn)) {
        if (!prev) return btn === CALC_KEYS.subtract ? prev + btn : prev;
        if (CALC_OPERATOR_KEYS.has(lastChar)) {
          return prev.slice(0, -1) + btn;
        }
      }
      if (btn === CALC_KEYS.decimal) {
        const lastNumber = prev.split(/[+\-*/]/).pop() || '';
        if (lastNumber.includes('.')) return prev;
      }
      return prev + btn;
    });
  }, [resetCalculator]);

  return { expression, hasError, resultDisplay, handleButton };
}
