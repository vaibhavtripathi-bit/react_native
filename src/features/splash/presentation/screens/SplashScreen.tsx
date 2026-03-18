import React, {useEffect} from 'react';
import {View, StyleSheet, Animated} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {AppText} from '../../../../core/widgets/AppText';
import {AppColors} from '../../../../core/theme/AppColors';
import {Routes, RootStackParamList} from '../../../../core/navigation/Routes';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

/**
 * SplashScreen — shown briefly on app launch while DI initializes.
 *
 * Navigates to MainTabs after a short delay.
 * In production, this is where you'd check auth state and route accordingly.
 */
export default function SplashScreen() {
  const navigation = useNavigation<NavigationProp>();
  const scaleAnim = React.useRef(new Animated.Value(0.8)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {toValue: 1, useNativeDriver: true, tension: 60, friction: 8}),
      Animated.timing(opacityAnim, {toValue: 1, duration: 600, useNativeDriver: true}),
    ]).start();

    const timer = setTimeout(() => {
      navigation.replace(Routes.MainTabs);
    }, 2000);

    return () => clearTimeout(timer);
  }, [navigation, scaleAnim, opacityAnim]);

  return (
    <View style={styles.screen}>
      <Animated.View style={{transform: [{scale: scaleAnim}], opacity: opacityAnim}}>
        <AppText style={styles.logo}>🍽️</AppText>
        <AppText variant="displayLarge" color={AppColors.textOnPrimary} align="center">
          FoodieApp
        </AppText>
        <AppText variant="bodyLarge" color={AppColors.primaryLight} align="center">
          Delicious food, delivered fast
        </AppText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logo: {
    fontSize: 80,
    textAlign: 'center',
    marginBottom: 16,
  },
});


