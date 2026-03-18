import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {navigationRef} from './NavigationService';
import {Routes, RootStackParamList, MainTabParamList} from './Routes';
import {AppColors} from '../theme/AppColors';
import {AppTypography} from '../theme/AppTypography';

// Screens — lazy imported to improve startup time
const SplashScreen = React.lazy(
  () => import('../../features/splash/presentation/screens/SplashScreen'),
);
const RestaurantListScreen = React.lazy(
  () =>
    import('../../features/restaurant_list/presentation/screens/RestaurantListScreen'),
);
const RestaurantDetailScreen = React.lazy(
  () =>
    import('../../features/restaurant_detail/presentation/screens/RestaurantDetailScreen'),
);
const CartScreen = React.lazy(
  () => import('../../features/cart/presentation/screens/CartScreen'),
);
const CheckoutScreen = React.lazy(
  () => import('../../features/order/presentation/screens/CheckoutScreen'),
);
const OrderConfirmationScreen = React.lazy(
  () => import('../../features/order/presentation/screens/OrderConfirmationScreen'),
);
const OrderHistoryScreen = React.lazy(
  () => import('../../features/order/presentation/screens/OrderHistoryScreen'),
);
const OrderDetailScreen = React.lazy(
  () => import('../../features/order/presentation/screens/OrderDetailScreen'),
);

// Tab icons
import {TabBarIcon} from '../widgets/TabBarIcon';
import {useCartItemCount} from '../../features/cart/presentation/hooks/useCartItemCount';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  const cartItemCount = useCartItemCount();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: AppColors.primary,
        tabBarInactiveTintColor: AppColors.textSecondary,
        tabBarStyle: {
          backgroundColor: AppColors.surface,
          borderTopColor: AppColors.border,
        },
        tabBarLabelStyle: {
          ...AppTypography.caption,
          marginBottom: 4,
        },
      }}>
      <Tab.Screen
        name={Routes.RestaurantListTab}
        component={RestaurantListScreen as React.ComponentType}
        options={{
          tabBarLabel: 'Restaurants',
          tabBarIcon: ({color, size}) => (
            <TabBarIcon name="restaurant" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name={Routes.CartTab}
        component={CartScreen as React.ComponentType}
        options={{
          tabBarLabel: 'Cart',
          tabBarBadge: cartItemCount > 0 ? cartItemCount : undefined,
          tabBarIcon: ({color, size}) => (
            <TabBarIcon name="cart" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name={Routes.OrderHistoryTab}
        component={OrderHistoryScreen as React.ComponentType}
        options={{
          tabBarLabel: 'Orders',
          tabBarIcon: ({color, size}) => (
            <TabBarIcon name="receipt" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        initialRouteName={Routes.Splash}
        screenOptions={{headerShown: false}}>
        <Stack.Screen name={Routes.Splash} component={SplashScreen as React.ComponentType} />
        <Stack.Screen name={Routes.MainTabs} component={MainTabs} />
        <Stack.Screen
          name={Routes.RestaurantDetail}
          component={RestaurantDetailScreen as React.ComponentType}
          options={{headerShown: true, title: ''}}
        />
        <Stack.Screen
          name={Routes.Checkout}
          component={CheckoutScreen as React.ComponentType}
          options={{headerShown: true, title: 'Checkout'}}
        />
        <Stack.Screen
          name={Routes.OrderConfirmation}
          component={OrderConfirmationScreen as React.ComponentType}
          options={{headerShown: false, gestureEnabled: false}}
        />
        <Stack.Screen
          name={Routes.OrderDetail}
          component={OrderDetailScreen as React.ComponentType}
          options={{headerShown: true, title: 'Order Details'}}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
