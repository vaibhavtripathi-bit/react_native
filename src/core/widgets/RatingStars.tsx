import React from 'react';
import {View, StyleSheet} from 'react-native';
import {AppText} from './AppText';
import {AppColors} from '../theme/AppColors';
import {AppSpacing} from '../theme/AppSpacing';

interface RatingStarsProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  reviewCount?: number;
}

/**
 * RatingStars — displays a star rating with optional numeric value and review count.
 *
 * Supports half-star precision. Accessible via accessibilityLabel.
 */
export const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  maxRating = 5,
  size = 'md',
  showValue = true,
  reviewCount,
}) => {
  const starSize = size === 'sm' ? 12 : size === 'md' ? 16 : 20;
  const clampedRating = Math.min(Math.max(0, rating), maxRating);

  const stars = Array.from({length: maxRating}, (_, i) => {
    const filled = i < Math.floor(clampedRating);
    const half = !filled && i < clampedRating;
    return filled ? '★' : half ? '⯨' : '☆';
  });

  return (
    <View
      style={styles.container}
      accessibilityLabel={`Rating: ${clampedRating} out of ${maxRating} stars${reviewCount ? `, ${reviewCount} reviews` : ''}`}>
      <AppText style={[styles.stars, {fontSize: starSize}]} color={AppColors.ratingGold}>
        {stars.join('')}
      </AppText>
      {showValue && (
        <AppText variant="labelMedium" style={styles.value}>
          {clampedRating.toFixed(1)}
        </AppText>
      )}
      {reviewCount !== undefined && (
        <AppText variant="caption" color={AppColors.textTertiary} style={styles.count}>
          ({reviewCount.toLocaleString()})
        </AppText>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSpacing.xs,
  },
  stars: {
    letterSpacing: 1,
  },
  value: {
    color: AppColors.textPrimary,
  },
  count: {
    marginLeft: AppSpacing.xxs,
  },
});
