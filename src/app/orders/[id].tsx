import { useLocalSearchParams } from 'expo-router';

import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { Alert, InitialTile } from '@/components/display';
import { HelpText } from '@/components/fields';
import {
  OrderDestination,
  OrderLines,
  OrderStatusGrid,
  OrderTimeline,
} from '@/components/order-parts';
import { Dialog, Overlay, useOverlay } from '@/components/overlay';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { buyerOrders } from '@/fixtures/shops';
import { useI18n } from '@/i18n';
import { goBack } from '@/lib/navigation';
import { orderView } from '@/lib/shop';

export default function OrderScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = orderView(buyerOrders.find((item) => item.id === id) ?? buyerOrders[0], i18n);
  const { overlay, open, close } = useOverlay<'cancelOrder'>();
  const canCancel = ['new', 'confirmed', 'packed'].includes(order.fulfilment);
  return (
    <Screen>
      <Header border title={order.id} titleDir="ltr" onBack={() => goBack('/orders')} />
      <Body px={20} pt={16} pb={24} gap={16}>
        <Box row gap={12}>
          <InitialTile
            initial={order.shop.logo}
            bg={order.shop.color}
            size={44}
            borderRadius={12}
          />
          <Box fill gap={4}>
            <Text weight="600" dir="auto">
              {order.shop.name}
            </Text>
            <Text variant="cap" color="n600">
              {order.dateLabel}
            </Text>
          </Box>
        </Box>
        <OrderStatusGrid order={order} />
        <HelpText icon="info">{t.sh_statusSeparate}</HelpText>
        <OrderTimeline steps={order.steps} />
        {(order.fulfilment === 'cancel_req' || order.fulfilment === 'cancelled') && (
          <Alert
            tone="warn"
            icon="info"
            text={order.fulfilment === 'cancel_req' ? t.sh_cancelNote_req : t.sh_cancelNote_done}
          />
        )}
        <OrderLines showDelivery order={order} />
        <OrderDestination order={order} />
        <Box gap={12}>
          {canCancel && (
            <Button
              variant="danger"
              label={t.sh_requestCancel}
              onPress={() => open('cancelOrder')}
            />
          )}
          <Button variant="secondary" icon="mail" label={t.sh_contactShop} />
        </Box>
        <BottomInset />
      </Body>
      <Overlay visible={!!overlay} onClose={close}>
        <Dialog
          regular
          title={t.sh_cancelT}
          body={t.sh_cancelB}
          cancelLabel={t.sh_keepOrder}
          confirmLabel={t.sh_requestCancel}
          confirmVariant="danger"
          onCancel={close}
          onConfirm={close}
        />
      </Overlay>
    </Screen>
  );
}
