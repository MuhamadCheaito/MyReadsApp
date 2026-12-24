import { StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';
import type { OrderView } from '@/lib/shop';
import { colors } from '@/theme/tokens';

import { Box } from './box';
import { BookCover } from './book-cover';
import { Badge, Card, Grid, Kpi } from './display';
import { Icon } from './icon';
import { Divider } from './section';
import { Text } from './text';

/** Payment and fulfilment side by side, because one does not imply the other. */
export function OrderStatusGrid({ order, seller }: { order: OrderView; seller?: boolean }) {
  const { t } = useI18n();
  return (
    <Grid>
      <Kpi label={t.sh_paymentStatus}>
        <Badge self="flex-start" label={order.paymentLabel} tone={order.paymentTone} />
        <Text variant="cap" color="n600">
          {order.paymentMethodLabel}
        </Text>
      </Kpi>
      <Kpi label={seller ? t.sh_fulfilment : t.sh_orderStatus}>
        <Badge self="flex-start" label={order.fulfilmentLabel} tone={order.fulfilmentTone} />
        <Text variant="cap" color="n600">
          {order.methodLabel}
        </Text>
      </Kpi>
    </Grid>
  );
}

export function OrderTimeline({ steps }: { steps: OrderView['steps'] }) {
  return (
    <View>
      {steps.map((step, index) => (
        <View
          key={step.label}
          accessible
          accessibilityState={{ checked: step.done }}
          style={styles.step}>
          {index < steps.length - 1 && (
            <View style={[styles.line, step.done && { backgroundColor: colors.i500 }]} />
          )}
          <View
            style={[styles.dot, step.done && styles.dotDone, step.current && styles.dotCurrent]}>
            {step.done && <Icon name="check" size={16} strokeWidth={3} color="white" />}
            {step.current && <View style={styles.dotInner} />}
          </View>
          <Box fill gap={4} pt={2}>
            <Text weight="600">{step.label}</Text>
            {!!step.detail && (
              <Text variant="cap" color="n600">
                {step.detail}
              </Text>
            )}
          </Box>
        </View>
      ))}
    </View>
  );
}

export function OrderLines({ order, showDelivery }: { order: OrderView; showDelivery?: boolean }) {
  const { t } = useI18n();
  return (
    <Card>
      {order.lines.map(({ listing, qty, total }) => (
        <Box key={listing.id} row gap={12}>
          <BookCover book={listing.book} size="xs" />
          <Box fill gap={4}>
            <Text weight="600" dir={listing.book.dir} lines={1}>
              {listing.book.title}
            </Text>
            <Text variant="cap" color="n600">{`${listing.conditionLabel} · ×${qty}`}</Text>
          </Box>
          <Text weight="800">{total}</Text>
        </Box>
      ))}
      <Divider />
      {showDelivery && <AmountRow label={t.sh_delivery} value={order.feeLabel} />}
      <AmountRow total label={t.sh_total} value={order.totalLabel} />
    </Card>
  );
}

export function AmountRow({
  label,
  value,
  total,
}: {
  label: string;
  value: string;
  total?: boolean;
}) {
  return (
    <Box row justify="space-between">
      <Text
        variant={total ? 't1' : 't2'}
        weight={total ? '700' : '400'}
        color={total ? 'ink' : 'n600'}>
        {label}
      </Text>
      <Text variant={total ? 't1' : 't2'} weight="800">
        {value}
      </Text>
    </Box>
  );
}

export function OrderDestination({ order }: { order: OrderView }) {
  return (
    <Card tone="muted" gap={4}>
      <Text variant="cap" color="n600">
        {order.whereTitle}
      </Text>
      <Text>{order.whereLabel}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingBottom: 16 },
  line: {
    position: 'absolute',
    start: 11,
    top: 24,
    bottom: 0,
    width: 2,
    backgroundColor: colors.n200,
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.n300,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: { backgroundColor: colors.i700, borderColor: colors.i700 },
  dotCurrent: { borderColor: colors.o500 },
  dotInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.o500 },
});
