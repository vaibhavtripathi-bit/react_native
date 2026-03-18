import React, {useState} from 'react';
import {View, ScrollView, StyleSheet} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {serviceLocator} from '../../../../core/di/ServiceLocator';
import {ServiceTokens} from '../../../../core/di/ServiceTokens';
import {PlaceOrderUseCase} from '../../domain/usecases/PlaceOrderUseCase';
import {DeliveryAddress} from '../../domain/entities/Order';
import {getCartStore} from '../../../cart/presentation/store/cartStoreInstance';
import {AppText} from '../../../../core/widgets/AppText';
import {AppButton} from '../../../../core/widgets/AppButton';
import {AppInput} from '../../../../core/widgets/AppInput';
import {AppColors} from '../../../../core/theme/AppColors';
import {AppSpacing, AppRadius} from '../../../../core/theme/AppSpacing';
import {formatCurrency} from '../../../../core/utils/FormatUtils';
import {validateRequired} from '../../../../core/utils/ValidationUtils';
import {Routes, RootStackParamList} from '../../../../core/navigation/Routes';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

/**
 * CheckoutScreen — collects delivery address and places the order.
 *
 * Form validation is done client-side before calling the use case.
 * The use case applies additional business-rule validation.
 */
export default function CheckoutScreen() {
  const navigation = useNavigation<NavigationProp>();
  const store = getCartStore();
  const {cart} = store();

  const [street, setStreet] = useState('');
  const [apartment, setApartment] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [instructions, setInstructions] = useState('');
  const [isPlacing, setIsPlacing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    const streetErr = validateRequired(street, 'Street address');
    const cityErr = validateRequired(city, 'City');
    const stateErr = validateRequired(state, 'State');
    const zipErr = validateRequired(zipCode, 'ZIP code');

    if (streetErr) newErrors.street = streetErr;
    if (cityErr) newErrors.city = cityErr;
    if (stateErr) newErrors.state = stateErr;
    if (zipErr) newErrors.zipCode = zipErr;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (!validate()) return;

    setIsPlacing(true);

    const deliveryAddress: DeliveryAddress = {
      street: street.trim(),
      apartment: apartment.trim() || undefined,
      city: city.trim(),
      state: state.trim(),
      zipCode: zipCode.trim(),
      instructions: instructions.trim() || undefined,
    };

    const placeOrderUseCase = serviceLocator.resolve<PlaceOrderUseCase>(
      ServiceTokens.PlaceOrderUseCase,
    );

    const result = await placeOrderUseCase.execute({
      restaurantId: cart.restaurantId!,
      restaurantName: cart.restaurantName!,
      items: cart.items,
      subtotal: cart.subtotal,
      deliveryFee: cart.deliveryFee,
      tax: cart.tax,
      total: cart.total,
      deliveryAddress,
    });

    setIsPlacing(false);

    if (result.isSuccess()) {
      navigation.replace(Routes.OrderConfirmation, {orderId: result.getValue().id});
    } else {
      setErrors({form: result.getFailure().message});
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <AppText variant="h2" style={styles.sectionTitle}>
        Delivery Address
      </AppText>

      <AppInput
        label="Street Address *"
        value={street}
        onChangeText={setStreet}
        error={errors.street}
        placeholder="123 Main St"
        autoComplete="street-address"
      />
      <AppInput
        label="Apartment / Suite"
        value={apartment}
        onChangeText={setApartment}
        placeholder="Apt 4B (optional)"
      />
      <AppInput
        label="City *"
        value={city}
        onChangeText={setCity}
        error={errors.city}
        placeholder="San Francisco"
        autoComplete="postal-address-locality"
      />
      <View style={styles.row}>
        <View style={styles.halfField}>
          <AppInput
            label="State *"
            value={state}
            onChangeText={setState}
            error={errors.state}
            placeholder="CA"
            autoCapitalize="characters"
            maxLength={2}
          />
        </View>
        <View style={styles.halfField}>
          <AppInput
            label="ZIP Code *"
            value={zipCode}
            onChangeText={setZipCode}
            error={errors.zipCode}
            placeholder="94105"
            keyboardType="numeric"
            maxLength={5}
          />
        </View>
      </View>
      <AppInput
        label="Delivery Instructions"
        value={instructions}
        onChangeText={setInstructions}
        placeholder="Leave at door, ring bell, etc."
        multiline
        numberOfLines={3}
      />

      {/* Order Summary */}
      <View style={styles.summaryCard}>
        <AppText variant="h3" style={styles.sectionTitle}>
          Order Summary
        </AppText>
        <AppText variant="bodySmall" color={AppColors.textSecondary}>
          {cart.restaurantName} · {cart.itemCount} item{cart.itemCount !== 1 ? 's' : ''}
        </AppText>

        <View style={styles.totals}>
          <TotalRow label="Subtotal" value={formatCurrency(cart.subtotal)} />
          <TotalRow label="Delivery" value={formatCurrency(cart.deliveryFee)} />
          <TotalRow label="Tax" value={formatCurrency(cart.tax)} />
          <View style={styles.divider} />
          <TotalRow label="Total" value={formatCurrency(cart.total)} bold />
        </View>
      </View>

      {errors.form && (
        <AppText variant="bodySmall" color={AppColors.error} style={styles.formError}>
          {errors.form}
        </AppText>
      )}

      <AppButton
        label={`Place Order · ${formatCurrency(cart.total)}`}
        onPress={handlePlaceOrder}
        loading={isPlacing}
        variant="primary"
        fullWidth
        size="lg"
        style={styles.placeButton}
      />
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
  screen: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  content: {
    padding: AppSpacing.lg,
    paddingBottom: AppSpacing.huge,
  },
  sectionTitle: {
    marginBottom: AppSpacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: AppSpacing.md,
  },
  halfField: {
    flex: 1,
  },
  summaryCard: {
    backgroundColor: AppColors.surface,
    borderRadius: AppRadius.lg,
    padding: AppSpacing.lg,
    marginTop: AppSpacing.lg,
  },
  totals: {
    marginTop: AppSpacing.md,
    gap: AppSpacing.sm,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  divider: {
    height: 1,
    backgroundColor: AppColors.divider,
    marginVertical: AppSpacing.xs,
  },
  formError: {
    marginTop: AppSpacing.sm,
    textAlign: 'center',
  },
  placeButton: {
    marginTop: AppSpacing.xl,
  },
});
