import React from 'react';
import {View, StyleSheet} from 'react-native';
import {AppText} from './AppText';
import {AppButton} from './AppButton';
import {AppColors} from '../theme/AppColors';
import {AppSpacing} from '../theme/AppSpacing';
import {Failure} from '../error/Failures';
import {getUserFriendlyMessage} from '../error/ErrorHandler';

interface ErrorViewProps {
  failure?: Failure;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

/**
 * ErrorView — standardized error state UI.
 *
 * Accepts either a typed Failure (auto-extracts message) or a raw string.
 * Shows a retry button when onRetry is provided.
 */
export const ErrorView: React.FC<ErrorViewProps> = ({
  failure,
  message,
  onRetry,
  retryLabel = 'Try Again',
}) => {
  const displayMessage = failure
    ? getUserFriendlyMessage(failure)
    : (message ?? 'Something went wrong.');

  return (
    <View style={styles.container} accessibilityRole="alert" accessibilityLabel={displayMessage}>
      <AppText style={styles.icon}>⚠️</AppText>
      <AppText variant="h3" align="center" style={styles.title}>
        Oops!
      </AppText>
      <AppText variant="bodyMedium" color={AppColors.textSecondary} align="center" style={styles.message}>
        {displayMessage}
      </AppText>
      {onRetry && (
        <AppButton
          label={retryLabel}
          onPress={onRetry}
          variant="primary"
          style={styles.button}
        />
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
  icon: {
    fontSize: 48,
    marginBottom: AppSpacing.lg,
  },
  title: {
    marginBottom: AppSpacing.sm,
  },
  message: {
    marginBottom: AppSpacing.xxl,
    lineHeight: 22,
  },
  button: {
    minWidth: 160,
  },
});
