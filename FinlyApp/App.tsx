import { useEffect, useState, useRef } from 'react';
import { Platform, Animated, Appearance , StyleSheet, View, Text, Image, TouchableOpacity } from 'react-native';
import { enableFreeze } from 'react-native-screens';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';

import { AppProvider } from './src/context/AppContext';
import { ConfigProvider , useConfig } from './src/context/ConfigContext';
import AppNavigator from './src/navigation/AppNavigator';
import ErrorBoundary from './src/components/ErrorBoundary';
import WebTabBlocked from './src/components/WebTabBlocked';
import { TAB_LOCK_STATUS, useWebTabLock } from './src/hooks/useWebTabLock';
import { initDatabase } from './src/database/database';
import { ERROR_PREFIXES, logError } from './src/utils/errors';
import { t } from './src/i18n';
import { darkColors } from './src/constants/themes';

import { THEMES } from './src/constants/types';
import { SPACING } from './src/constants/spacing';
import { FONT_WEIGHTS } from './src/constants/fontWeights';
import { BUTTON_BORDER_RADIUS, LARGE_BORDER_RADIUS } from './src/components/componentStyles';
import { SPLASH_LOGO_SIZE } from './src/constants/layout';

enableFreeze(true);

const EXIT_DURATION = 400;
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

function SplashScreen({ exiting }: { exiting: boolean }) {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.8)).current;
  const exitOpacity = useRef(new Animated.Value(1)).current;
  const exitScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(logoOpacity, { toValue: 1, duration: 800, useNativeDriver: USE_NATIVE_DRIVER }),
      Animated.spring(logoScale, { toValue: 1, friction: 5, tension: 60, useNativeDriver: USE_NATIVE_DRIVER }),
    ]).start();

    return () => {
      logoOpacity.stopAnimation();
      logoScale.stopAnimation();
    };
  }, [logoOpacity, logoScale]);

  useEffect(() => {
    if (!exiting) return;
    Animated.parallel([
      Animated.timing(exitOpacity, { toValue: 0, duration: EXIT_DURATION, useNativeDriver: USE_NATIVE_DRIVER }),
      Animated.timing(exitScale, { toValue: 1.1, duration: EXIT_DURATION, useNativeDriver: USE_NATIVE_DRIVER }),
    ]).start();
  }, [exiting, exitOpacity, exitScale]);

  return (
    <Animated.View style={[styles.splash, { opacity: exitOpacity, transform: [{ scale: exitScale }] }]}>
      <Animated.View style={{ opacity: logoOpacity, transform: [{ scale: logoScale }] }}>
        <Image source={require('./assets/icon.png')} style={styles.splashLogo} />
      </Animated.View>
    </Animated.View>
  );
}

function ThemeStatusBar() {
  const { config } = useConfig();
  const isDark = config.theme === THEMES.dark
    || (config.theme === THEMES.system && Appearance.getColorScheme() === THEMES.dark);
  return <StatusBar style={isDark ? 'light' : 'dark'} />;
}

export default function App() {
  const [dbReady, setDbReady] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [showApp, setShowApp] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [dbAttempt, setDbAttempt] = useState(0);
  const { status: tabLockStatus, retry: retryTabLock } = useWebTabLock();

  const retryDatabase = () => {
    setDbError(null);
    setDbReady(false);
    setShowApp(false);
    setExiting(false);
    setDbAttempt(attempt => attempt + 1);
  };

  useEffect(() => {
    if (tabLockStatus !== TAB_LOCK_STATUS.acquired) return;
    async function setup() {
      try {
        await initDatabase();
        setDbReady(true);
      } catch (error) {
        logError(ERROR_PREFIXES.databaseInit, error);
        setDbError(String(error));
      }
    }
    setup();
  }, [tabLockStatus, dbAttempt]);

  useEffect(() => {
    if (!dbReady) return;
    setExiting(true);
    const timer = setTimeout(() => setShowApp(true), EXIT_DURATION);
    return () => clearTimeout(timer);
  }, [dbReady]);

  if (tabLockStatus === TAB_LOCK_STATUS.blocked) {
    return <WebTabBlocked onRetry={retryTabLock} />;
  }

  if (tabLockStatus === TAB_LOCK_STATUS.failed) {
    const labels = t();
    return (
      <View style={styles.error}>
        <StatusBar style="light" />
        <Text style={styles.errorTitle}>{labels.error_title}</Text>
        <Text style={styles.errorMessage}>{labels.error_generic}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={retryTabLock} accessibilityRole="button">
          <Text style={styles.retryText}>{labels.error_boundary_retry}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (dbError) {
    const labels = t();
    return (
      <View style={styles.error}>
        <StatusBar style="light" />
        <Text style={styles.errorTitle}>{labels.error_title}</Text>
        <Text style={styles.errorMessage}>{labels.error_generic}</Text>
        <Text style={styles.errorDetail} numberOfLines={4}>{dbError}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={retryDatabase} accessibilityRole="button">
          <Text style={styles.retryText}>{labels.error_boundary_retry}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!showApp) {
    return <SplashScreen exiting={exiting} />;
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <ConfigProvider>
        <AppProvider>
          <ErrorBoundary>
            <AppNavigator />
          </ErrorBoundary>
          <ThemeStatusBar />
        </AppProvider>
      </ConfigProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  splash: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: darkColors.background,
    gap: SPACING.lg,
  },
  splashLogo: {
    width: SPLASH_LOGO_SIZE,
    height: SPLASH_LOGO_SIZE,
    borderRadius: LARGE_BORDER_RADIUS,
  },
  error: {
    flex: 1,
    backgroundColor: darkColors.background,
    padding: SPACING.xl,
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  errorTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: FONT_WEIGHTS.bold,
  },
  errorMessage: {
    color: 'white',
    fontSize: 14,
  },
  errorDetail: {
    color: darkColors.textSecondary,
    fontSize: 12,
  },
  retryButton: {
    alignSelf: 'flex-start',
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.smMid,
    borderRadius: BUTTON_BORDER_RADIUS,
    backgroundColor: darkColors.primary,
  },
  retryText: {
    color: darkColors.background,
    fontSize: 14,
    fontWeight: FONT_WEIGHTS.semibold,
  },
});
