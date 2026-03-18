import {TextStyle} from 'react-native';
import {AppColors} from './AppColors';

/**
 * AppTypography — text style tokens.
 *
 * All Text components should use these styles instead of inline fontSize/fontWeight.
 * This ensures consistent typography and makes font changes app-wide.
 */
export const AppTypography: Record<string, TextStyle> = {
  // Display
  displayLarge: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 40,
    color: AppColors.textPrimary,
    letterSpacing: -0.5,
  },
  displayMedium: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
    color: AppColors.textPrimary,
    letterSpacing: -0.3,
  },

  // Headings
  h1: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 32,
    color: AppColors.textPrimary,
  },
  h2: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
    color: AppColors.textPrimary,
  },
  h3: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 24,
    color: AppColors.textPrimary,
  },
  h4: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
    color: AppColors.textPrimary,
  },

  // Body
  bodyLarge: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
    color: AppColors.textPrimary,
  },
  bodyMedium: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
    color: AppColors.textPrimary,
  },
  bodySmall: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 18,
    color: AppColors.textSecondary,
  },

  // Labels
  labelLarge: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    color: AppColors.textPrimary,
  },
  labelMedium: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
    color: AppColors.textPrimary,
  },

  // Caption
  caption: {
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 16,
    color: AppColors.textSecondary,
  },

  // Button
  button: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
    letterSpacing: 0.3,
  },
  buttonSmall: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
} as const;
