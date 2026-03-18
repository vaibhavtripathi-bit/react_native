import React from 'react';
import {View, StyleSheet} from 'react-native';
import {AppText} from './AppText';
import {AppColors} from '../theme/AppColors';
import {AppSpacing} from '../theme/AppSpacing';
import {AppButton} from './AppButton';

interface EmptyViewProps {
  title: string;
  message?: string;
  icon?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/**
 * EmptyView — standardized empty state UI.
 *
 * Used when a list has no items (empty search results, empty cart, etc.).
 */
export const EmptyView: React.FC<EmptyViewProps> = ({
  title,
  message,
  icon = '🍽️',
  actionLabel,
  onAction,
}) => {
  return (
    <View style={styles.container}>
      <AppText style={styles.icon}>{icon}</AppText>
      <AppText variant="h3" align="center" style={styles.title}>
        {title}
      </AppText>
      {message && (
        <AppText variant="bodyMedium" color={AppColors.textSecondary} align="center" style={styles.message}>
          {message}
        </AppText>
      )}
      {actionLabel && onAction && (
        <AppButton
          label={actionLabel}
          onPress={onAction}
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
    fontSize: 64,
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
