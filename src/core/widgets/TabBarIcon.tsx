import React from 'react';
import {Text, StyleSheet} from 'react-native';

interface TabBarIconProps {
  name: 'restaurant' | 'cart' | 'receipt';
  color: string;
  size: number;
}

/**
 * TabBarIcon — emoji-based tab bar icons.
 *
 * In production, replace with react-native-vector-icons or @expo/vector-icons.
 * Using emoji here avoids native linking requirements for the demo.
 */
export const TabBarIcon: React.FC<TabBarIconProps> = ({name, color, size}) => {
  const icons: Record<TabBarIconProps['name'], string> = {
    restaurant: '🍽️',
    cart: '🛒',
    receipt: '📋',
  };

  return (
    <Text style={[styles.icon, {fontSize: size, color}]} accessibilityElementsHidden>
      {icons[name]}
    </Text>
  );
};

const styles = StyleSheet.create({
  icon: {
    textAlign: 'center',
  },
});
