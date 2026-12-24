import type { OrderView } from '@/lib/shop';

import { Box } from './box';
import { Avatar, Badge, InitialTile } from './display';
import { Row } from './section';
import { Text } from './text';

/** Order in a list. Sellers see the buyer, and buyers see the shop. */
export function OrderRow({
  order,
  meta,
  onPress,
}: {
  order: OrderView;
  meta: string;
  onPress: () => void;
}) {
  return (
    <Row top onPress={onPress}>
      {order.buyer ? (
        <Avatar initials={order.buyer.initials} color={order.buyer.color} />
      ) : (
        <InitialTile initial={order.shop.logo} bg={order.shop.color} size={40} borderRadius={12} />
      )}
      <Box fill gap={6}>
        <Box row gap={8} justify="space-between">
          <Text weight="600">{order.id}</Text>
          <Text weight="800">{order.totalLabel}</Text>
        </Box>
        <Text variant="cap" color="n600">
          {meta}
        </Text>
        <Box row wrap gap={6}>
          <Badge label={order.paymentLabel} tone={order.paymentTone} />
          <Badge label={order.fulfilmentLabel} tone={order.fulfilmentTone} />
        </Box>
      </Box>
    </Row>
  );
}
