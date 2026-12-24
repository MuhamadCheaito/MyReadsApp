import { router, useLocalSearchParams } from 'expo-router';

import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { Badge, Card, EmptyState, type Tone } from '@/components/display';
import { ActionBar, Body, Screen } from '@/components/screen';
import { Span, Text } from '@/components/text';
import { buyerOrders } from '@/fixtures/shops';
import { formDefaults } from '@/fixtures/forms';
import { useI18n } from '@/i18n';
import { orderView } from '@/lib/shop';

export default function OrderPlacedScreen() {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const { id } = useLocalSearchParams<{ id?: string }>();
  const order = orderView(buyerOrders.find((item) => item.id === id) ?? buyerOrders[0], i18n);
  const statuses: { title: string; label: string; tone: Tone; note: string }[] = [
    {
      title: t.sh_paymentStatus,
      label: order.paymentLabel,
      tone: order.paymentTone,
      note: t.sh_payNote_processing,
    },
    {
      title: t.sh_orderStatus,
      label: order.fulfilmentLabel,
      tone: order.fulfilmentTone,
      note: t.sh_waitConfirm,
    },
  ];
  return (
    <Screen>
      <Body pb={24}>
        <EmptyState
          pt={40}
          pb={16}
          icon="checkCircle"
          tone="green"
          title={t.sh_orderPlacedT}
          body={
            <Text color="n600" center>
              {`${t.sh_orderNo} `}
              <Span color="ink">{order.id}</Span>
            </Text>
          }>
          <Text color="n600" center>
            {fmt(t.sh_sentTo, { e: formDefaults.email })}
          </Text>
        </EmptyState>
        <Box px={20} gap={12}>
          {statuses.map((status) => (
            <Card key={status.title}>
              <Box row gap={8} justify="space-between">
                <Text color="n600">{status.title}</Text>
                <Badge label={status.label} tone={status.tone} />
              </Box>
              <Text variant="cap" color="n600">
                {status.note}
              </Text>
            </Card>
          ))}
        </Box>
      </Body>
      <ActionBar stack>
        <Button
          label={t.sh_viewOrder}
          onPress={() => router.replace({ pathname: '/orders/[id]', params: { id: order.id } })}
        />
        <Button
          variant="tertiary"
          label={t.sh_keepBrowsing}
          onPress={() => router.dismissTo({ pathname: '/clubs', params: { view: 'discover' } })}
        />
      </ActionBar>
    </Screen>
  );
}
