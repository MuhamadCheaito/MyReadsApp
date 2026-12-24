import { router, useLocalSearchParams } from 'expo-router';

import { Chip } from '@/components/controls';
import { EmptyState } from '@/components/display';
import { OrderRow } from '@/components/order-row';
import { Body, BottomInset, Header, HScroll, Screen } from '@/components/screen';
import { List } from '@/components/section';
import { sellerOrders } from '@/fixtures/shops';
import { useI18n } from '@/i18n';
import { goBack, useRouteState } from '@/lib/navigation';
import { orderView } from '@/lib/shop';
import type { Fulfilment } from '@/types';

type OrderFilter = 'todo' | 'transit' | 'pickup' | 'cancel' | 'done';

const stages: Record<OrderFilter, Fulfilment[]> = {
  todo: ['new', 'confirmed', 'packed'],
  transit: ['shipped'],
  pickup: ['ready'],
  cancel: ['cancel_req'],
  done: ['delivered', 'picked', 'cancelled'],
};

export default function SellerOrdersScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const { id } = useLocalSearchParams<{ id: string }>();
  const [filter, setFilter] = useRouteState<OrderFilter>('tab', 'todo');
  const inStage = (stage: OrderFilter) =>
    sellerOrders.filter((order) => stages[stage].includes(order.fulfilment));
  const filters: [OrderFilter, string][] = [
    ['todo', t.sh_f_todo],
    ['transit', t.sh_f_transit],
    ['pickup', t.sh_f_pickup],
    ['cancel', t.sh_f_cancel],
    ['done', t.sh_f_done],
  ];
  const shown = inStage(filter);
  return (
    <Screen>
      <Header
        border
        title={t.sh_orders}
        onBack={() => goBack({ pathname: '/club/[id]/shop-admin', params: { id } })}
      />
      <HScroll gap={8} style={{ paddingVertical: 10 }}>
        {filters.map(([value, label]) => (
          <Chip
            key={value}
            compact
            label={`${label}  ${inStage(value).length}`}
            selected={filter === value}
            onPress={() => setFilter(value)}
          />
        ))}
      </HScroll>
      <Body>
        {shown.length === 0 && <EmptyState icon="checkCircle" tone="green" body={t.sh_noOrders} />}
        <List>
          {shown.map((item) => {
            const order = orderView(item, i18n);
            return (
              <OrderRow
                key={order.id}
                order={order}
                meta={`${i18n.name(order.buyer?.name ?? '')} · ${order.dateLabel} · ${order.methodLabel}`}
                onPress={() =>
                  router.push({
                    pathname: '/club/[id]/orders/[orderId]',
                    params: { id, orderId: order.id },
                  })
                }
              />
            );
          })}
        </List>
        <BottomInset min={16} />
      </Body>
    </Screen>
  );
}
