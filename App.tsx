/**
 * MatrimonyApp — Root component.
 * Initialises i18n, React Query, React Navigation, and all global providers.
 */
import React, { Suspense, useEffect } from 'react';
import { View, ActivityIndicator, Text, ScrollView, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Sentry from '@sentry/react-native';

// Initialise i18n — must run before any component that uses translations
import './src/utils/i18n/i18n.config';

import { queryClient } from './src/utils/providers/queryClient';
import { ThemeProvider } from './src/theme/ThemeContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { NetworkStatusBanner } from './src/components/ui/NetworkStatusBanner';
import { ToastContainer } from './src/components/ui/Toast';
import { useInactivityLogout } from './src/hooks/useInactivityLogout';
import { useBiometricAppLock } from './src/hooks/useBiometricAppLock';
import { BiometricLockOverlay } from './src/components/security/BiometricLockOverlay';
import { logger } from './src/utils/logger';
import { APP_ENV, SENTRY_DSN } from './src/constants/env';
import { useDemoBootstrap } from './src/bootstrap/useDemoBootstrap';
import { useAuthStore } from './src/store/authStore';
import { chatWsService } from './src/services/chatWebSocketService';

// ─── Sentry init (noop in dev) ────────────────────────────────────────────────
if (!__DEV__) {
  Sentry.init({
    dsn: SENTRY_DSN,
    environment: APP_ENV || 'production',
    tracesSampleRate: 0.2,
    enableNativeCrashHandling: true,
  });
}

// ─── Diagnostic error boundary ───────────────────────────────────────────────
// Catches any render-time JS error and displays it on screen so we can identify
// exactly which component/import is crashing. Remove once the issue is fixed.
interface EBState { error: Error | null }
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, EBState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error: Error): EBState { return { error }; }
  override render() {
    const { error } = this.state;
    console.log('error in error boundary', error);
    if (error) {
      return (
        <ScrollView style={eb.container} contentContainerStyle={eb.content}>
          <Text style={eb.title}>App crashed — error caught</Text>
          <Text style={eb.name}>{error.name}: {error.message}</Text>
          <Text style={eb.stack}>{error.stack}</Text>
        </ScrollView>
      );
    }
    return this.props.children;
  }
}
const eb = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d0d0d' },
  content: { padding: 20 },
  title: { color: '#ff4444', fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  name: { color: '#ff8888', fontSize: 14, marginBottom: 10 },
  stack: { color: '#aaa', fontSize: 11, fontFamily: 'monospace' },
});

// ─── Inner app shell (hooks can access providers here) ───────────────────────
function AppShell(): React.JSX.Element {
  const demoReady = useDemoBootstrap();
  useInactivityLogout();
  const { isLocked, isUnlocking, unlock } = useBiometricAppLock();
  useEffect(() => { logger.info('App started'); }, []);

  // Connect the chat WebSocket as soon as the user is authenticated and
  // disconnect cleanly when they log out. No-op in __DEV__ (demo mode).
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  useEffect(() => {
    if (isAuthenticated) {
      chatWsService.connect();
    } else {
      chatWsService.disconnect();
    }
    return () => { chatWsService.disconnect(); };
  }, [isAuthenticated]);
  return (
    <View style={{ flex: 1 }}>
      <NetworkStatusBanner />
      {!demoReady ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <Suspense fallback={<View style={{ flex: 1 }}><ActivityIndicator size="large" /></View>}>
          <RootNavigator />
        </Suspense>
      )}
      <ToastContainer />
      {isLocked && <BiometricLockOverlay onUnlock={unlock} isUnlocking={isUnlocking} />}
    </View>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────
function App(): React.JSX.Element {
  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <QueryClientProvider client={queryClient}>
            <ThemeProvider>
              <NavigationContainer>
                <AppShell />
              </NavigationContainer>
            </ThemeProvider>
          </QueryClientProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}

export default __DEV__ ? App : Sentry.wrap(App);
