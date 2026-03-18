/**
 * AppColors — design token color palette.
 *
 * Never use raw hex strings in components. Always reference tokens here.
 * This makes theme changes (dark mode, rebranding) a single-file update.
 */
export const AppColors = {
  // Brand
  primary: '#FF6B35',
  primaryLight: '#FF8F65',
  primaryDark: '#E5521C',
  secondary: '#2EC4B6',
  secondaryLight: '#5DD4CC',
  secondaryDark: '#1A9E96',

  // Semantic
  success: '#27AE60',
  successLight: '#D5F5E3',
  warning: '#F39C12',
  warningLight: '#FEF9E7',
  error: '#E74C3C',
  errorLight: '#FDEDEC',
  info: '#3498DB',
  infoLight: '#EBF5FB',

  // Neutrals
  background: '#F8F9FA',
  surface: '#FFFFFF',
  surfaceVariant: '#F1F3F4',
  border: '#E8EAED',
  divider: '#F1F3F4',

  // Text
  textPrimary: '#1A1A2E',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  textDisabled: '#D1D5DB',
  textOnPrimary: '#FFFFFF',
  textOnDark: '#FFFFFF',

  // Rating
  ratingGold: '#F59E0B',
  ratingEmpty: '#E5E7EB',

  // Overlays
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.2)',

  // Skeleton / Shimmer
  shimmerBase: '#E8EAED',
  shimmerHighlight: '#F8F9FA',

  // Transparent
  transparent: 'transparent',
} as const;

export type AppColor = (typeof AppColors)[keyof typeof AppColors];
