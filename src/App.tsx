import React, {useEffect, useState} from 'react';
import {View, StyleSheet, StatusBar} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {AppNavigator} from './core/navigation/AppNavigator';
import {initializeDependencies} from './core/di/InjectionContainer';
import {OfflineBanner} from './core/widgets/OfflineBanner';
import {LoadingView} from './core/widgets/LoadingView';
import {ErrorView} from './core/widgets/ErrorView';
import {AppColors} from './core/theme/AppColors';

type AppState = 'initializing' | 'ready' | 'error';

/**
 * App — the root component.
 *
 * Responsibilities:
 * 1. Initialize the DI container (async, before rendering any screens)
 * 2. Provide GestureHandler and SafeArea context to the entire tree
 * 3. Render the AppNavigator once DI is ready
 * 4. Show the OfflineBanner at the root level (visible on all screens)
 *
 * Why initialize DI here and not in index.js?
 * - Keeps index.js minimal (just the AppRegistry call)
 * - Allows showing a loading UI during async initialization
 * - Error boundary can catch DI failures gracefully
 */
export default function App() {
  const [appState, setAppState] = useState<AppState>('initializing');
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    initializeDependencies()
      .then(() => setAppState('ready'))
      .catch(error => {
        console.error('[App] DI initialization failed:', error);
        setInitError(String(error));
        setAppState('error');
      });
  }, []);

  if (appState === 'initializing') {
    return (
      <View style={styles.initScreen}>
        <LoadingView message="Starting up..." fullScreen />
      </View>
    );
  }

  if (appState === 'error') {
    return (
      <View style={styles.initScreen}>
        <ErrorView
          message={initError ?? 'Failed to initialize the app.'}
          onRetry={() => {
            setAppState('initializing');
            initializeDependencies()
              .then(() => setAppState('ready'))
              .catch(e => {
                setInitError(String(e));
                setAppState('error');
              });
          }}
        />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={AppColors.background}
          translucent={false}
        />
        <OfflineBanner />
        <AppNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  initScreen: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
});
