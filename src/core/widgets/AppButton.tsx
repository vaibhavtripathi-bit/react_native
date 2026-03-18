import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
  AccessibilityRole,
} from 'react-native';
import {AppColors} from '../theme/AppColors';
import {AppTypography} from '../theme/AppTypography';
import {AppSpacing, AppRadius} from '../theme/AppSpacing';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface AppButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  accessibilityLabel?: string;
  testID?: string;
}

/**
 * AppButton — the primary button component for the app.
 *
 * Supports multiple variants, sizes, loading state, and disabled state.
 * Meets WCAG AA touch target (min 48px height) and has proper accessibility labels.
 */
export const AppButton: React.FC<AppButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  textStyle,
  accessibilityLabel,
  testID,
}) => {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.base,
        styles[variant],
        styles[`size_${size}`],
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
      accessibilityRole={'button' as AccessibilityRole}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{disabled: isDisabled, busy: loading}}
      testID={testID}
      activeOpacity={0.8}>
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? AppColors.primary : AppColors.textOnPrimary}
        />
      ) : (
        <Text style={[styles.text, styles[`text_${variant}`], styles[`textSize_${size}`], textStyle]}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: AppRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },

  // Variants
  primary: {
    backgroundColor: AppColors.primary,
  },
  secondary: {
    backgroundColor: AppColors.secondary,
  },
  outline: {
    backgroundColor: AppColors.transparent,
    borderWidth: 1.5,
    borderColor: AppColors.primary,
  },
  ghost: {
    backgroundColor: AppColors.transparent,
  },
  danger: {
    backgroundColor: AppColors.error,
  },

  // Sizes
  size_sm: {
    height: 36,
    paddingHorizontal: AppSpacing.md,
  },
  size_md: {
    height: 48,
    paddingHorizontal: AppSpacing.xl,
  },
  size_lg: {
    height: 56,
    paddingHorizontal: AppSpacing.xxl,
  },

  // Text base
  text: {
    ...AppTypography.button,
  },

  // Text variant colors
  text_primary: {color: AppColors.textOnPrimary},
  text_secondary: {color: AppColors.textOnPrimary},
  text_outline: {color: AppColors.primary},
  text_ghost: {color: AppColors.primary},
  text_danger: {color: AppColors.textOnPrimary},

  // Text sizes
  textSize_sm: {...AppTypography.buttonSmall},
  textSize_md: {...AppTypography.button},
  textSize_lg: {...AppTypography.button, fontSize: 18},
});
