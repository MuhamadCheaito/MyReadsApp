import { type Href, router, useLocalSearchParams } from 'expo-router';

import { Box } from '@/components/box';
import { Button, IconButton } from '@/components/button';
import { Badge, Grid, IconTile, Kpi } from '@/components/display';
import { ChevronEnd } from '@/components/icon';
import { OrderRow } from '@/components/order-row';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { List, Row } from '@/components/section';
import { Text } from '@/components/text';
import { listings, sellerOrders } from '@/fixtures/shops';
import { num, useI18n } from '@/i18n';
import { goBack } from '@/lib/navigation';
import { orderView, shopView } from '@/lib/shop';
import type { IconName } from '@/theme/icon-paths';

export default function ShopAdminScreen() {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const { id } = useLocalSearchParams<{ id: string }>();
  const shop = shopView(id, i18n);
  const mine = Object.values(listings).filter((item) => item.clubId === shop.clubId);
  const live = mine.filter((item) => item.status === 'pub');
  const drafts = mine.filter((item) => item.status === 'draft').length;
  const toFulfil = sellerOrders.filter((order) =>
    ['new', 'confirmed', 'packed'].includes(order.fulfilment),
  ).length;
  const cancellations = sellerOrders.filter((order) => order.fulfilment === 'cancel_req').length;

  const settings: Href = { pathname: '/club/[id]/shop-settings', params: { id } };
  const toListings = (tab?: string): Href => ({
    pathname: '/club/[id]/listings',
    params: { id, tab },
  });
  const toOrders = (tab?: string): Href => ({ pathname: '/club/[id]/orders', params: { id, tab } });
  const totals: [number, string, Href][] = [
    [toFulfil, t.sh_toFulfil, toOrders('todo')],
    [live.length, t.sh_liveListings, toListings('pub')],
    [
      live.filter((item) => item.stock > 0 && item.stock <= 2).length,
      t.sh_lowStock,
      toListings('pub'),
    ],
    [cancellations, t.sh_cancelReqs, toOrders('cancel')],
  ];
  const links: { icon: IconName; title: string; detail?: string; href: Href }[] = [
    {
      icon: 'library',
      title: t.sh_listings,
      detail: fmt(t.sh_listingsSum, { a: live.length, b: drafts }),
      href: toListings(),
    },
    {
      icon: 'box',
      title: t.sh_orders,
      detail: fmt(t.sh_ordersSum2, { a: toFulfil, b: cancellations }),
      href: toOrders(),
    },
    { icon: 'gear', title: t.sh_shopSettings, href: settings },
  ];
  return (
    <Screen>
      <Header
        border
        title={shop.name}
        titleDir="auto"
        onBack={() => goBack({ pathname: '/club/[id]', params: { id, tab: 'shop' } })}
        right={
          <IconButton icon="gear" label={t.sh_shopSettings} onPress={() => router.push(settings)} />
        }
      />
      <Body px={20} pt={16} pb={24} gap={16}>
        <Box row wrap gap={8}>
          <Badge tone="green" label={t.sh_live} />
          <Badge label={t.sh_sellerOnly} />
          <Box fill />
          <Button
            variant="tertiary"
            compact
            icon="eye"
            label={t.sh_viewAsBuyer}
            onPress={() => router.push({ pathname: '/club/[id]', params: { id, tab: 'shop' } })}
          />
        </Box>
        <Grid>
          {totals.map(([value, label, href]) => (
            <Kpi key={label} value={num(value)} label={label} onPress={() => router.push(href)} />
          ))}
        </Grid>
        <List card>
          {links.map((link) => (
            <Row key={link.title} onPress={() => router.push(link.href)}>
              <IconTile icon={link.icon} />
              <Box fill>
                <Text weight="500">{link.title}</Text>
                {link.detail && (
                  <Text variant="cap" color="n600">
                    {link.detail}
                  </Text>
                )}
              </Box>
              <ChevronEnd />
            </Row>
          ))}
        </List>
        <Text variant="h3" accessibilityRole="header">
          {t.sh_recentOrders}
        </Text>
        <List card>
          {sellerOrders.slice(0, 3).map((item) => {
            const order = orderView(item, i18n);
            return (
              <OrderRow
                key={order.id}
                order={order}
                meta={`${i18n.name(order.buyer?.name ?? '')} · ${order.countLabel}`}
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
        <BottomInset />
      </Body>
    </Screen>
  );
}
