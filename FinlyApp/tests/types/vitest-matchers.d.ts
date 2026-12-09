import 'vitest';
import type { JestNativeMatchers } from '@testing-library/react-native/dist/matchers/types';

// React Native Testing Library augments `@jest/expect`, which Vitest 5 no longer
// merges into its assertions (the extension point is now `Matchers<R, T>`).
// Mirror the RNTL matchers onto Vitest so `toBeDisabled()`, `toHaveTextContent()`
// and the rest keep their types.
declare module 'vitest' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-object-type -- declaration merging needs an empty body that mirrors vitest's Matchers<R, T>
  interface Matchers<R extends void | Promise<void>, T> extends JestNativeMatchers<R> {}
}
