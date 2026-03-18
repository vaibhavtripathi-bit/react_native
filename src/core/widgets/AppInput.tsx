import React, {useState} from 'react';
import {
  View,
  TextInput,
  TextInputProps,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import {AppText} from './AppText';
import {AppColors} from '../theme/AppColors';
import {AppSpacing, AppRadius} from '../theme/AppSpacing';
import {AppTypography} from '../theme/AppTypography';

interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
}

/**
 * AppInput — accessible text input with label, error, and hint support.
 *
 * Meets WCAG AA: label is always associated with the input via accessibilityLabel.
 * Error state changes border color and shows error message below.
 */
export const AppInput: React.FC<AppInputProps> = ({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  onRightIconPress,
  style,
  ...props
}) => {
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? AppColors.error
    : focused
    ? AppColors.primary
    : AppColors.border;

  return (
    <View style={styles.wrapper}>
      {label && (
        <AppText variant="labelMedium" style={styles.label}>
          {label}
        </AppText>
      )}
      <View style={[styles.inputContainer, {borderColor}, style]}>
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        <TextInput
          style={styles.input}
          placeholderTextColor={AppColors.textTertiary}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel={label}
          accessibilityHint={hint}
          {...props}
        />
        {rightIcon && (
          <TouchableOpacity
            style={styles.rightIcon}
            onPress={onRightIconPress}
            disabled={!onRightIconPress}>
            {rightIcon}
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <AppText variant="caption" color={AppColors.error} style={styles.error}>
          {error}
        </AppText>
      )}
      {hint && !error && (
        <AppText variant="caption" color={AppColors.textTertiary} style={styles.hint}>
          {hint}
        </AppText>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: AppSpacing.md,
  },
  label: {
    marginBottom: AppSpacing.xs,
    color: AppColors.textSecondary,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: AppRadius.md,
    backgroundColor: AppColors.surface,
    minHeight: 48,
    paddingHorizontal: AppSpacing.md,
  },
  input: {
    flex: 1,
    ...AppTypography.bodyMedium,
    color: AppColors.textPrimary,
    paddingVertical: AppSpacing.sm,
  },
  leftIcon: {
    marginRight: AppSpacing.sm,
  },
  rightIcon: {
    marginLeft: AppSpacing.sm,
  },
  error: {
    marginTop: AppSpacing.xs,
  },
  hint: {
    marginTop: AppSpacing.xs,
  },
});
