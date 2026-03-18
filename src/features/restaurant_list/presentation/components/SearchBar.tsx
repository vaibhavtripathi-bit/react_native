import React, {useState, useCallback} from 'react';
import {View, TextInput, TouchableOpacity, StyleSheet} from 'react-native';
import {AppText} from '../../../../core/widgets/AppText';
import {AppColors} from '../../../../core/theme/AppColors';
import {AppSpacing, AppRadius} from '../../../../core/theme/AppSpacing';
import {AppTypography} from '../../../../core/theme/AppTypography';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: (query: string) => void;
  onClear: () => void;
  placeholder?: string;
}

/**
 * SearchBar — debounced search input for the restaurant list.
 *
 * Debounce is handled in the parent hook (useRestaurantList) to keep
 * this component pure and reusable.
 */
export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  onSubmit,
  onClear,
  placeholder = 'Search restaurants, cuisines...',
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.inputWrapper}>
        <AppText style={styles.searchIcon}>🔍</AppText>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={() => onSubmit(value)}
          placeholder={placeholder}
          placeholderTextColor={AppColors.textTertiary}
          returnKeyType="search"
          accessibilityLabel="Search restaurants"
          accessibilityHint="Type to search by name or cuisine"
          clearButtonMode="never"
        />
        {value.length > 0 && (
          <TouchableOpacity
            onPress={onClear}
            style={styles.clearButton}
            accessibilityLabel="Clear search"
            accessibilityRole="button">
            <AppText style={styles.clearIcon}>✕</AppText>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: AppSpacing.lg,
    paddingVertical: AppSpacing.sm,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.surface,
    borderRadius: AppRadius.full,
    paddingHorizontal: AppSpacing.md,
    height: 48,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: AppSpacing.sm,
  },
  input: {
    flex: 1,
    ...AppTypography.bodyMedium,
    color: AppColors.textPrimary,
  },
  clearButton: {
    padding: AppSpacing.xs,
    marginLeft: AppSpacing.xs,
  },
  clearIcon: {
    fontSize: 14,
    color: AppColors.textTertiary,
  },
});
