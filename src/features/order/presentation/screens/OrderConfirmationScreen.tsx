import React, {useEffect, useState} from 'react';
import {View, StyleSheet, Animated} from 'react-native';
import {useRoute, RouteProp, useNavigation} from '@react-navigation/native';
import {serviceLocator} from '../../../../core/di/ServiceLocator';
import {ServiceTokens} from '../../../../core/di/ServiceTokens';
import {GetOrderHistoryUseCase} from '../../domain/usecases/GetOrderHistoryUseCase';
import {Order, ORDER_STATUS_ICONS, ORDER_STATUS_LABELS} from '../../domain/entities/Order';
import {AppText} from '../../../../core/widgets/AppText';
import {AppButton} from '../../../../core/widgets/AppButton';
import {AppColors} from '../../../../core/theme/AppColors';
import {AppSpacing, AppRadius} from '../../../../core/theme/AppSpacing';
import {formatCurrency, formatDeliveryTime} from '../../../../core/utils/FormatUtils';
import {Routes, RootStackParamList} from '../../../../core/navigation/Routes';

type RouteProps = RouteProp<RootStackParamList, typeof Routes.OrderConfirmation>;

/**
 * OrderConfirmationScreen — shown after a successful order placement.
 *
 * Animates in the success state. Shows order summary and estimated delivery.
 * Back navigation is disabled (gestureEnabled: false in navigator).
 */
export default function OrderConfirmationScreen() {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation();
  const {orderId} = route.params;
  const [order, setOrder] = useState<Order | null>(null);

  const scaleAnim = React.useRef(new Animated.Value(0)).current;
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const useCase = serviceLocator.resolve<GetOrderHistoryUseCase>(
      ServiceTokens.GetOrderHistoryUseCase,
    );
    useCase.execute().then(result => {
      if (result.isSuccess()) {
        const found = result.getValue().find(o => o.id === orderId);
        setOrder(found ?? null);
      }
    });

    Animated.sequence([
      Animated.spring(scaleAnim, {toValue: 1, useNativeDriver: true, tension: 50, friction: 5}),
      Animated.timing(fadeAnim, {toValue: 1, duration: 400, useNativeDriver: true}),
    ]).start();
  }, [orderId, scaleAnim, fadeAnim]);

  return (
    <View style={styles.screen}>
      <Animated.View style={[styles.successIcon, {transform: [{scale: scaleAnim}]}]}>
        <AppText style={styles.emoji}>🎉</AppText>
      </Animated.View>

      <AppText variant="displayMedium" align="center" style={styles.title}>
        Order Placed!
      </AppText>
      <AppText variant="bodyLarge" color={AppColors.textSecondary} align="center" style={styles.subtitle}>
        Your order has been confirmed and is being prepared.
      </AppText>

      <Animated.View style={[styles.card, {opacity: fadeAnim}]}>
        <InfoRow label="Order ID" value={orderId} />
        {order && (
          <>
            <InfoRow label="Restaurant" value={order.restaurantName} />
            <InfoRow label="Status" value={`${ORDER_STATUS_ICONS[order.status]} ${ORDER_STATUS_LABELS[order.status]}`} />
            <InfoRow
              label="Estimated Delivery"
              value={formatDeliveryTime(order.estimatedDeliveryTime - 5, order.estimatedDeliveryTime + 5)}
            />
            <InfoRow label="Total" value={formatCurrency(order.total)} highlight />
          </>
        )}
      </Animated.View>

      <AppButton
        label="Track Order"
        onPress={() => navigation.navigate(Routes.OrderDetail as never, {orderId} as never)}
        variant="primary"
        fullWidth
        size="lg"
        style={styles.button}
      />
      <AppButton
        label="Back to Restaurants"
        onPress={() => navigation.navigate(Routes.MainTabs as never)}
        variant="ghost"
        fullWidth
        style={styles.ghostButton}
      />
    </View>
  );
}

function InfoRow({label, value, highlight = false}: {label: string; value: string; highlight?: boolean}) {
  return (
    <View style={styles.infoRow}>
      <AppText variant="bodySmall" color={AppColors.textSecondary}>
        {label}
      </AppText>
      <AppText variant="labelMedium" color={highlight ? AppColors.primary : AppColors.textPrimary}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AppColors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: AppSpacing.xl,
  },
  successIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: AppColors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: AppSpacing.xl,
  },
  emoji: {
    fontSize: 48,
  },
  title: {
    marginBottom: AppSpacing.sm,
  },
  subtitle: {
    marginBottom: AppSpacing.xxl,
    lineHeight: 24,
  },
  card: {
    width: '100%',
    backgroundColor: AppColors.surface,
    borderRadius: AppRadius.lg,
    padding: AppSpacing.lg,
    gap: AppSpacing.md,
    marginBottom: AppSpacing.xxl,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  button: {
    width: '100%',
    marginBottom: AppSpacing.sm,
  },
  ghostButton: {
    width: '100%',
  },
});
