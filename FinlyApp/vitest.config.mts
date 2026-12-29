import { defineConfig } from 'vitest/config';

/** React Native's import-time deprecation warnings are noise, not test failures. */
const RN_DEPRECATION_WARNINGS = [
  'ProgressBarAndroid has been extracted',
  'SafeAreaView has been deprecated',
  'Clipboard has been extracted',
  'InteractionManager has been deprecated',
  'PushNotificationIOS has been extracted',
];

export default defineConfig({
  test: {
    onConsoleLog(log) {
      return !RN_DEPRECATION_WARNINGS.some(prefix => log.includes(prefix));
    },
    projects: [
      './vitest.unit.config.mts',
      './vitest.app.config.mts',
      './vitest.web.config.mts',
    ],
  },
});
