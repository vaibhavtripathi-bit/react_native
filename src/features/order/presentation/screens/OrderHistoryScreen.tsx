import React, {useEffect, useState} from 'react';
import {View, FlatList, StyleSheet, TouchableOpacity, ListRenderItem} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {serviceLocator} from '../../../../core/di/ServiceLocator';
import {ServiceTokens} from '../../../../core/di/ServiceTokens';
import {GetOrderHistoryUseCase} from '../../domain/usecases/GetOrderHistoryUseCase';
import {Order, ORDER_STATUS_ICONS, ORDER_STATUS_LABELS} from '../../domain/entities/Order';
import {AppText} from '../../../../core/widgets/AppText';
import {LoadingView} from '../../../../core/widgets/LoadingView';
import {EmptyView} from '../../../../core/widgets/EmptyView';
import {AppColors} from '../../../../core/theme/AppColors';
import {AppSpacing, AppRadius, AppShadow} from '../../../../core/theme/AppSpacing';
import {formatCurrency, formatDate} from '../../../../core/utils/FormatUtils';
import {Routes, RootStackParamList} from '../../../../core/navigation/Routes';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function OrderHistoryScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const useCase = serviceLocator.resolve<GetOrderHistoryUseCase>(
      ServiceTokens.GetOrderHistoryUseCase,
    );
    useCase.execute().then(result => {
      if (result.isSuccess()) setOrders(result.getValue());
      setLoading(false);
    });
  }, []);

  const renderItem: ListRenderItem<Order> = ({item}) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate(Routes.OrderDetail, {orderId: item.id})}
      accessibilityRole="button"
      accessibilityLabel={`Order from ${item.restaurantName}, ${ORDER_STATUS_LABELS[item.status]}`}>
      <View style={styles.cardHeader}>
        <AppText variant="h4">{item.restaurantName}</AppText>
        <View style={[styles.statusBadge, {backgroundColor: getStatusColor(item.status) + '20'}]}>
          <AppText variant="caption" color={getStatusColor(item.status)}>
            {ORDER_STATUS_ICONS[item.status]} {ORDER_STATUS_LABELS[item.status]}
          </AppText>
        </View>
      </View>
      <AppText variant="bodySmall" color={AppColors.textSecondary}>
        {item.itemCount ?? item.items.reduce((s, i) => s + i.quantity, 0)} items · {formatCurrency(item.total)}
      </AppText>
      <AppText variant="caption" color={AppColors.textTertiary}>
        {formatDate(item.placedAt)}
      </AppText>
    </TouchableOpacity>
  );

  if (loading) return <LoadingView message="Loading orders..." fullScreen />;

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <AppText variant="h2">Your Orders</AppText>
      </View>
      <FlatList
        data={orders}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyView
            title="No orders yet"
            message="Your order history will appear here."
            icon="📋"
            actionLabel="Browse Restaurants"
            onAction={() => navigation.navigate(Routes.MainTabs)}
          />
        }
      />
    </View>
  );
}

function getStatusColor(status: Order['status']): string {
  switch (status) {
    case 'delivered': return AppColors.success;
    case 'cancelled': return AppColors.error;
    case 'out_for_delivery': return AppColors.secondary;
    default: return AppColors.primary;
  }
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: AppColors.background},
  header: {padding: AppSpacing.lg, backgroundColor: AppColors.surface, borderBottomWidth: 1, borderBottomColor: AppColors.border},
  listContent: {padding: AppSpacing.lg, gap: AppSpacing.md, flexGrow: 1},
  card: {
    backgroundColor: AppColors.surface,
    borderRadius: AppRadius.lg,
    padding: AppSpacing.lg,
    gap: AppSpacing.xs,
    ...AppShadow.sm,
  },
  cardHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: AppSpacing.xs},
  statusBadge: {paddingHorizontal: AppSpacing.sm, paddingVertical: AppSpacing.xxs, borderRadius: AppRadius.full},
});
