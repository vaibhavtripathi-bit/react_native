import React, {useEffect, useState} from 'react';
import {View, ScrollView, StyleSheet} from 'react-native';
import {useRoute, RouteProp} from '@react-navigation/native';
import {serviceLocator} from '../../../../core/di/ServiceLocator';
import {ServiceTokens} from '../../../../core/di/ServiceTokens';
import {GetOrderHistoryUseCase} from '../../domain/usecases/GetOrderHistoryUseCase';
import {Order, ORDER_STATUS_ICONS, ORDER_STATUS_LABELS} from '../../domain/entities/Order';
import {AppText} from '../../../../core/widgets/AppText';
import {LoadingView} from '../../../../core/widgets/LoadingView';
import {AppColors} from '../../../../core/theme/AppColors';
import {AppSpacing, AppRadius} from '../../../../core/theme/AppSpacing';
import {formatCurrency, formatDate, formatTime} from '../../../../core/utils/FormatUtils';
import {Routes, RootStackParamList} from '../../../../core/navigation/Routes';

type RouteProps = RouteProp<RootStackParamList, typeof Routes.OrderDetail>;

export default function OrderDetailScreen() {
  const route = useRoute<RouteProps>();
  const {orderId} = route.params;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const useCase = serviceLocator.resolve<GetOrderHistoryUseCase>(
      ServiceTokens.GetOrderHistoryUseCase,
    );
    useCase.execute().then(result => {
      if (result.isSuccess()) {
        setOrder(result.getValue().find(o => o.id === orderId) ?? null);
      }
      setLoading(false);
    });
  }, [orderId]);

  if (loading) return <LoadingView fullScreen />;
  if (!order) return null;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Status */}
      <View style={styles.statusCard}>
        <AppText style={styles.statusEmoji}>{ORDER_STATUS_ICONS[order.status]}</AppText>
        <AppText variant="h2" align="center">{ORDER_STATUS_LABELS[order.status]}</AppText>
        <AppText variant="bodyMedium" color={AppColors.textSecondary} align="center">
          Order #{order.id}
        </AppText>
        <AppText variant="caption" color={AppColors.textTertiary} align="center">
          Placed on {formatDate(order.placedAt)} at {formatTime(order.placedAt)}
        </AppText>
      </View>

      {/* Items */}
      <View style={styles.section}>
        <AppText variant="h3" style={styles.sectionTitle}>Items</AppText>
        {order.items.map(item => (
          <View key={item.id} style={styles.itemRow}>
            <AppText variant="bodyMedium">
              {item.quantity}× {item.menuItem.name}
            </AppText>
            <AppText variant="bodyMedium">{formatCurrency(item.subtotal)}</AppText>
          </View>
        ))}
      </View>

      {/* Delivery Address */}
      <View style={styles.section}>
        <AppText variant="h3" style={styles.sectionTitle}>Delivery Address</AppText>
        <AppText variant="bodyMedium">{order.deliveryAddress.street}</AppText>
        {order.deliveryAddress.apartment && (
          <AppText variant="bodyMedium">{order.deliveryAddress.apartment}</AppText>
        )}
        <AppText variant="bodyMedium">
          {order.deliveryAddress.city}, {order.deliveryAddress.state} {order.deliveryAddress.zipCode}
        </AppText>
      </View>

      {/* Totals */}
      <View style={styles.section}>
        <AppText variant="h3" style={styles.sectionTitle}>Payment</AppText>
        <TotalRow label="Subtotal" value={formatCurrency(order.subtotal)} />
        <TotalRow label="Delivery Fee" value={formatCurrency(order.deliveryFee)} />
        <TotalRow label="Tax" value={formatCurrency(order.tax)} />
        <View style={styles.divider} />
        <TotalRow label="Total" value={formatCurrency(order.total)} bold />
      </View>
    </ScrollView>
  );
}

function TotalRow({label, value, bold = false}: {label: string; value: string; bold?: boolean}) {
  return (
    <View style={styles.totalRow}>
      <AppText variant={bold ? 'labelLarge' : 'bodyMedium'} color={bold ? AppColors.textPrimary : AppColors.textSecondary}>
        {label}
      </AppText>
      <AppText variant={bold ? 'labelLarge' : 'bodyMedium'} color={bold ? AppColors.primary : AppColors.textPrimary}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: AppColors.background},
  content: {padding: AppSpacing.lg, gap: AppSpacing.lg, paddingBottom: AppSpacing.huge},
  statusCard: {
    backgroundColor: AppColors.surface,
    borderRadius: AppRadius.lg,
    padding: AppSpacing.xl,
    alignItems: 'center',
    gap: AppSpacing.xs,
  },
  statusEmoji: {fontSize: 48, marginBottom: AppSpacing.sm},
  section: {
    backgroundColor: AppColors.surface,
    borderRadius: AppRadius.lg,
    padding: AppSpacing.lg,
    gap: AppSpacing.sm,
  },
  sectionTitle: {marginBottom: AppSpacing.xs},
  itemRow: {flexDirection: 'row', justifyContent: 'space-between'},
  totalRow: {flexDirection: 'row', justifyContent: 'space-between'},
  divider: {height: 1, backgroundColor: AppColors.divider, marginVertical: AppSpacing.xs},
});
