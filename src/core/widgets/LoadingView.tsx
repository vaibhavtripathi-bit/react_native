import React from 'react';
import {View, ActivityIndicator, StyleSheet} from 'react-native';
import {AppColors} from '../theme/AppColors';
import {AppText} from './AppText';
import {AppSpacing} from '../theme/AppSpacing';

interface LoadingViewProps {
  message?: string;
  fullScreen?: boolean;
}

/**
 * LoadingView — centered loading spinner with optional message.
 *
 * Used as the loading state in all feature screens.
 * fullScreen=true fills the entire screen; false fills its container.
 */
export const LoadingView: React.FC<LoadingViewProps> = ({
  message,
  fullScreen = false,
}) => {
  return (
    <View
      style={[styles.container, fullScreen && styles.fullScreen]}
      accessibilityRole="progressbar"
      accessibilityLabel={message ?? 'Loading'}>
      <ActivityIndicator size="large" color={AppColors.primary} />
      {message && (
        <AppText variant="bodyMedium" color={AppColors.textSecondary} style={styles.message}>
          {message}
        </AppText>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: AppSpacing.xxl,
  },
  fullScreen: {
    backgroundColor: AppColors.background,
  },
  message: {
    marginTop: AppSpacing.md,
    textAlign: 'center',
  },
});
