import { useLocalSearchParams } from 'expo-router';

import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { Avatar, Badge, Card } from '@/components/display';
import { Field, HelpText, Input } from '@/components/fields';
import {
  OrderDestination,
  OrderLines,
  OrderStatusGrid,
  OrderTimeline,
} from '@/components/order-parts';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { sellerOrders } from '@/fixtures/shops';
import { type I18n, useI18n } from '@/i18n';
import { goBack } from '@/lib/navigation';
import { orderView } from '@/lib/shop';
import type { Fulfilment, Order } from '@/types';

/** The seller's next step, or nothing once the order is finished or waiting on a decision. */
function nextStep({ method, fulfilment }: Order, { t }: I18n) {
  const pickup: Partial<Record<Fulfilment, string>> = {
    new: t.sh_next_confirm,
    confirmed: t.sh_next_ready,
    ready: t.sh_next_picked,
  };
  const ship: Partial<Record<Fulfilment, string>> = {
    new: t.sh_next_confirm,
    confirmed: t.sh_next_pack,
    packed: t.sh_next_ship,
    shipped: t.sh_next_deliver,
  };
  return (method === 'pickup' ? pickup : ship)[fulfilment];
}

export default function SellerOrderScreen() {
  const i18n = useI18n();
  const { t, loc } = i18n;
  const { id, orderId } = useLocalSearchParams<{ id: string; orderId: string }>();
  const source = sellerOrders.find((item) => item.id === orderId) ?? sellerOrders[0];
  const order = orderView(source, i18n);
  const next = nextStep(source, i18n);
  return (
    <Screen>
      <Header
        border
        title={order.id}
        titleDir="ltr"
        onBack={() => goBack({ pathname: '/club/[id]/orders', params: { id } })}
      />
      <Body px={20} pt={16} pb={24} gap={16}>
        {order.buyer && (
          <Card row gap={12}>
            <Avatar initials={order.buyer.initials} color={order.buyer.color} />
            <Box fill gap={4}>
              <Text weight="600" dir="auto">
                {order.buyer.name}
              </Text>
              <Text variant="cap" color="n600">
                {order.contact}
              </Text>
            </Box>
            <Text variant="cap" color="n600">
              {order.dateLabel}
            </Text>
          </Card>
        )}
        {order.fulfilment === 'cancel_req' && (
          <Card gap={12} style={{ borderColor: '#F59E0B' }}>
            <Badge self="flex-start" icon="alert" tone="amber" label={t.sh_ful_cancel_req} />
            {order.reason && <Text>{`“${loc(order.reason)}”`}</Text>}
            <Text variant="cap" color="n600">
              {t.sh_cancelApproveNote}
            </Text>
            <Box row wrap gap={12}>
              <Button variant="secondary" compact grow label={t.decline} />
              <Button variant="danger" compact grow label={t.sh_approveCancel} />
            </Box>
          </Card>
        )}
        <OrderStatusGrid seller order={order} />
        <HelpText icon="info">{t.sh_payFromProvider}</HelpText>
        <OrderTimeline steps={order.steps} />
        {order.fulfilment === 'packed' && order.method === 'ship' && (
          <Field label={t.sh_tracking} optional>
            <Input ltr placeholder="LB-0000-0000" />
          </Field>
        )}
        <OrderLines order={order} />
        <OrderDestination order={order} />
      </Body>
      {next && (
        <ActionBar>
          <Button grow label={next} />
        </ActionBar>
      )}
    </Screen>
  );
}
