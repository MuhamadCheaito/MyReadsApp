import { router } from 'expo-router';

import { IconButton } from '@/components/button';
import { OrderRow } from '@/components/order-row';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { List } from '@/components/section';
import { buyerOrders } from '@/fixtures/shops';
import { useI18n } from '@/i18n';
import { goBack } from '@/lib/navigation';
import { orderView } from '@/lib/shop';

export default function OrdersScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  return (
    <Screen>
      <Header
        border
        title={t.sh_myOrders}
        onBack={() => goBack('/profile')}
        right={<IconButton icon="bag" label={t.sh_cart} onPress={() => router.push('/cart')} />}
      />
      <Body>
        <List>
          {buyerOrders.map((item) => {
            const order = orderView(item, i18n);
            return (
              <OrderRow
                key={order.id}
                order={order}
                meta={`${i18n.name(order.shop.name)} · ${order.dateLabel} · ${order.countLabel}`}
                onPress={() => router.push({ pathname: '/orders/[id]', params: { id: order.id } })}
              />
            );
          })}
        </List>
        <BottomInset min={16} />
      </Body>
    </Screen>
  );
}
