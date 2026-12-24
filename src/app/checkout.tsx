import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { OptionCard, Segmented } from '@/components/controls';
import { Alert, Card, IconTile } from '@/components/display';
import { Field, HelpText, Input } from '@/components/fields';
import { AmountRow } from '@/components/order-parts';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { Divider } from '@/components/section';
import { Text } from '@/components/text';
import { formDefaults } from '@/fixtures/forms';
import { addresses } from '@/fixtures/shops';
import { money, useI18n } from '@/i18n';
import { goBack, useVariant } from '@/lib/navigation';
import { cartView, parseCart } from '@/lib/shop';

type Method = 'ship' | 'pickup';
type Payment = 'card4242' | 'card0341' | 'cash';
type CheckoutParams = { cart?: string; address?: string; payment?: Payment };

export default function CheckoutScreen() {
  const i18n = useI18n();
  const { t, fmt, loc, count } = i18n;
  const params = useLocalSearchParams<CheckoutParams>();
  const variant = useVariant();
  const invalid = variant === 'error';
  // Checkout always shows an order, so a link without a cart falls back to the design's example.
  const cart = cartView(parseCart(params.cart || 'l1x1,l5x1'), i18n);
  const [method, setMethod] = useState<Method>('ship');
  const [addressId, setAddressId] = useState(params.address ?? 'a1');
  const [payment, setPayment] = useState<Payment>(params.payment ?? 'card4242');
  const { shop } = cart;
  if (!shop) return null;

  const shipping = method === 'ship';
  const unavailable = shipping && !shop.regions.includes(addresses[addressId].region);
  const fee = shipping ? shop.fee : 0;
  const total = money(cart.subtotal + fee);
  const payments: { value: Payment; label: string; detail?: string; icon: 'card' | 'box' }[] = [
    { value: 'card4242', label: t.sh_card4242, icon: 'card' },
    { value: 'card0341', label: t.sh_card0341, detail: t.sh_expired, icon: 'card' },
    { value: 'cash', label: shipping ? t.sh_cod : t.sh_payPickup, icon: 'box' },
  ];
  const heading = (title: string) => (
    <Text variant="h3" accessibilityRole="header">
      {title}
    </Text>
  );

  return (
    <Screen>
      <Header
        border
        title={t.sh_checkout}
        onBack={() => goBack({ pathname: '/cart', params: { cart: params.cart } })}
      />
      <Body px={20} pt={16} pb={24} gap={20}>
        {variant === 'payFail' && (
          <Alert tone="error" icon="alert" title={t.sh_payFailT} text={t.sh_payFailB} />
        )}
        {invalid && (
          <Alert tone="error" icon="alert" text={fmt(t.eFix, { n: count(1, 'fields') })} />
        )}
        <Box gap={12}>
          {heading(t.sh_contact)}
          <Field label={t.fullName}>
            <Input defaultValue={formDefaults.name} />
          </Field>
          <Field label={t.email}>
            <Input ltr defaultValue={formDefaults.email} keyboardType="email-address" />
          </Field>
          <Field label={t.sh_phone} error={invalid && t.ePhone}>
            <Input
              ltr
              invalid={invalid}
              defaultValue={invalid ? '03' : formDefaults.phone}
              keyboardType="phone-pad"
            />
          </Field>
        </Box>
        <Box gap={12}>
          {heading(t.sh_delivery)}
          <Segmented<Method>
            options={[
              { value: 'ship', label: t.sh_ship, disabled: !shop.delivers },
              { value: 'pickup', label: t.sh_pickup, disabled: !shop.pickup },
            ]}
            value={method}
            onChange={setMethod}
          />
          {shipping ? (
            <>
              <Box gap={8}>
                {Object.values(addresses).map((address) => (
                  <OptionCard
                    key={address.id}
                    titleSmall
                    icon="pinMap"
                    title={loc(address.label)}
                    subtitle={loc(address.line)}
                    selected={address.id === addressId}
                    onPress={() => setAddressId(address.id)}
                  />
                ))}
              </Box>
              {unavailable && (
                <Alert
                  tone="error"
                  icon="alert"
                  text={fmt(t.sh_noDelivery, { shop: shop.name, r: shop.regionNames })}
                />
              )}
              <HelpText icon="truck">{shop.deliveryLine}</HelpText>
            </>
          ) : (
            <Card tone="muted" row gap={12} style={{ alignItems: 'flex-start' }}>
              <IconTile icon="pinMap" />
              <Box fill gap={4}>
                <Text weight="600">{t.sh_pickupAt}</Text>
                <Text variant="cap" color="n600">
                  {shop.pickupLabel}
                </Text>
              </Box>
            </Card>
          )}
        </Box>
        <Box gap={12}>
          {heading(t.sh_payment)}
          <Box gap={8}>
            {payments.map((item) => (
              <OptionCard
                key={item.value}
                titleSmall
                icon={item.icon}
                title={item.label}
                subtitle={item.detail}
                selected={payment === item.value}
                onPress={() => setPayment(item.value)}
              />
            ))}
          </Box>
          <HelpText icon="info">{t.sh_noRealPay}</HelpText>
        </Box>
        <Box gap={8}>
          {heading(t.sh_summary)}
          <Card>
            {cart.items.map((item) => (
              <Box key={item.listingId} row gap={8}>
                <Text dir={item.listing.book.dir} lines={1} style={{ flex: 1 }}>
                  {item.listing.book.title}
                </Text>
                <Text variant="cap" color="n600">{`×${item.qty}`}</Text>
                <Text weight="800">{money(item.lineTotal)}</Text>
              </Box>
            ))}
            <Divider />
            <AmountRow label={t.sh_subtotal} value={cart.subtotalLabel} />
            <AmountRow label={t.sh_delivery} value={fee ? money(fee) : t.sh_free} />
            <AmountRow total label={t.sh_total} value={total} />
          </Card>
        </Box>
      </Body>
      <ActionBar>
        <Button
          grow
          disabled={cart.hasSoldOut}
          label={`${t.sh_placeOrder} · ${total}`}
          onPress={() => router.replace({ pathname: '/orders/placed', params: { id: 'MR-24829' } })}
        />
      </ActionBar>
    </Screen>
  );
}
