import React from 'react';
import {Text, TextProps, StyleSheet} from 'react-native';
import {AppTypography} from '../theme/AppTypography';
import {AppColors} from '../theme/AppColors';

type TypographyVariant = keyof typeof AppTypography;

interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: string;
  align?: 'left' | 'center' | 'right';
}

/**
 * AppText — typography-aware Text wrapper.
 *
 * Always use AppText instead of raw <Text> to ensure consistent typography.
 * The variant prop maps directly to AppTypography tokens.
 */
export const AppText: React.FC<AppTextProps> = ({
  variant = 'bodyMedium',
  color,
  align,
  style,
  children,
  ...props
}) => {
  return (
    <Text
      style={[
        AppTypography[variant],
        color ? {color} : undefined,
        align ? {textAlign: align} : undefined,
        style,
      ]}
      {...props}>
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  base: {
    color: AppColors.textPrimary,
  },
});

export default AppText;
