import React, {useEffect, useState} from 'react';
import {View, StyleSheet, Animated} from 'react-native';
import {AppText} from './AppText';
import {AppColors} from '../theme/AppColors';
import {AppSpacing} from '../theme/AppSpacing';
import {serviceLocator} from '../di/ServiceLocator';
import {ServiceTokens} from '../di/ServiceTokens';
import {IConnectivityService} from '../network/IConnectivityService';

/**
 * OfflineBanner — shows a persistent banner when the device is offline.
 *
 * Subscribes to connectivity changes and animates in/out.
 * Place this at the root layout level (in App.tsx) so it appears on all screens.
 */
export const OfflineBanner: React.FC = () => {
  const [isOffline, setIsOffline] = useState(false);
  const translateY = React.useRef(new Animated.Value(-50)).current;

  useEffect(() => {
    const connectivity = serviceLocator.resolve<IConnectivityService>(
      ServiceTokens.ConnectivityService,
    );

    const unsubscribe = connectivity.addConnectivityListener(connected => {
      setIsOffline(!connected);
      Animated.spring(translateY, {
        toValue: connected ? -50 : 0,
        useNativeDriver: true,
      }).start();
    });

    return unsubscribe;
  }, [translateY]);

  if (!isOffline) return null;

  return (
    <Animated.View style={[styles.banner, {transform: [{translateY}]}]}>
      <AppText variant="labelMedium" color={AppColors.textOnPrimary} align="center">
        📡 You're offline — showing cached data
      </AppText>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  banner: {
    backgroundColor: AppColors.textPrimary,
    paddingVertical: AppSpacing.sm,
    paddingHorizontal: AppSpacing.lg,
    alignItems: 'center',
  },
});
