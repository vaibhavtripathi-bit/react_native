import React from 'react';
import {ScrollView, TouchableOpacity, StyleSheet, View} from 'react-native';
import {AppText} from '../../../../core/widgets/AppText';
import {AppColors} from '../../../../core/theme/AppColors';
import {AppSpacing, AppRadius} from '../../../../core/theme/AppSpacing';

interface FilterChip {
  id: string;
  label: string;
  icon?: string;
}

interface FilterChipsProps {
  chips: FilterChip[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

/**
 * FilterChips — horizontal scrollable filter chips for cuisine type filtering.
 *
 * Selecting a chip again deselects it (toggle behavior).
 */
export const FilterChips: React.FC<FilterChipsProps> = ({chips, selectedId, onSelect}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      accessibilityRole="tablist">
      {chips.map(chip => {
        const isSelected = selectedId === chip.id;
        return (
          <TouchableOpacity
            key={chip.id}
            style={[styles.chip, isSelected && styles.chipSelected]}
            onPress={() => onSelect(isSelected ? null : chip.id)}
            accessibilityRole="tab"
            accessibilityLabel={chip.label}
            accessibilityState={{selected: isSelected}}>
            {chip.icon && <AppText style={styles.chipIcon}>{chip.icon}</AppText>}
            <AppText
              variant="labelMedium"
              color={isSelected ? AppColors.textOnPrimary : AppColors.textSecondary}>
              {chip.label}
            </AppText>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: AppSpacing.lg,
    paddingVertical: AppSpacing.sm,
    gap: AppSpacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: AppSpacing.md,
    paddingVertical: AppSpacing.xs,
    borderRadius: AppRadius.full,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: AppColors.surface,
    gap: AppSpacing.xs,
  },
  chipSelected: {
    backgroundColor: AppColors.primary,
    borderColor: AppColors.primary,
  },
  chipIcon: {
    fontSize: 14,
  },
});
