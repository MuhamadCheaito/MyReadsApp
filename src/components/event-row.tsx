import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';
import { dayOfMonth, weekdayIndex } from '@/lib/dates';
import { eventView } from '@/lib/events';
import { usePreferences } from '@/store/preferences';
import { colors } from '@/theme/tokens';
import type { BookEvent } from '@/types';

import { Box } from './box';
import { Tap } from './button';
import { Badge } from './display';
import { ChevronEnd, Icon } from './icon';
import { Row } from './section';
import { Text } from './text';

export const openEvent = (id: string, today: string) =>
  router.push({ pathname: '/event/[id]', params: { id, today } });

function DateTile({ iso }: { iso: string }) {
  const i18n = useI18n();
  const scale = usePreferences((state) => state.textScale);
  const small = { fontSize: 11 * scale, lineHeight: 14 * scale };
  return (
    <View style={[styles.dateTile, { width: 52 * scale }]}>
      <Text weight="700" color="i600" center style={small}>
        {i18n.month(iso)}
      </Text>
      <Text weight="800" center style={{ fontSize: 20 * scale, lineHeight: 26 * scale }}>
        {dayOfMonth(iso)}
      </Text>
      <Text color="n600" center style={small}>
        {i18n.weekday(weekdayIndex(iso))}
      </Text>
    </View>
  );
}

export function EventRow({ event, today }: { event: BookEvent; today: string }) {
  const i18n = useI18n();
  const view = eventView(event, today, i18n);
  return (
    <Row top onPress={() => openEvent(event.id, today)} style={{ paddingVertical: 12 }}>
      <DateTile iso={event.start} />
      <Box fill gap={4}>
        <Text variant="h3" dir="auto" lines={2}>
          {view.nameLabel}
        </Text>
        <Text variant="cap" color="n600">
          {view.meta}
        </Text>
        <Text>{view.when}</Text>
        <Box row wrap gap={6} pt={2}>
          <Badge label={view.statusLabel} tone={view.statusTone} />
          {event.free && <Badge label={i18n.t.ev_freeL} tone="indigo" />}
          {event.sample && <Badge label={i18n.t.ev_sample} />}
        </Box>
      </Box>
      <ChevronEnd />
    </Row>
  );
}

/** Colored banner for the featured event on Home and the top of an event page. */
export function EventBanner({
  event,
  today,
  detail,
}: {
  event: BookEvent;
  today: string;
  detail?: boolean;
}) {
  const i18n = useI18n();
  const view = eventView(event, today, i18n);
  const status = <Badge label={view.statusLabel} tone={view.statusTone} />;
  return (
    <Tap
      disabled={detail}
      accessibilityRole={detail ? 'none' : 'button'}
      onPress={() => openEvent(event.id, today)}
      style={[styles.banner, { backgroundColor: event.bg }]}>
      <View pointerEvents="none" style={[styles.glow, { backgroundColor: event.fg }]} />
      {detail ? (
        <Box row wrap gap={8}>
          {status}
          <Badge label={view.typeLabel} onDark={event.fg} />
        </Box>
      ) : (
        status
      )}
      <Text variant={detail ? 'h2' : 'h3'} tint={event.fg} dir="auto">
        {view.nameLabel}
      </Text>
      {detail && event.edition && <Text tint={event.fg}>{i18n.loc(event.edition)}</Text>}
      <Text weight="600" tint={event.fg}>
        {view.range}
      </Text>
      {!detail && (
        <Box row gap={6}>
          <Icon name="pinMap" size={16} tint={event.fg} />
          <Text tint={event.fg} style={{ flexShrink: 1 }}>
            {view.venueLabel}
          </Text>
        </Box>
      )}
    </Tap>
  );
}

const styles = StyleSheet.create({
  dateTile: {
    borderRadius: 14,
    backgroundColor: colors.i50,
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 2,
  },
  banner: { borderRadius: 20, padding: 16, gap: 8, alignItems: 'flex-start', overflow: 'hidden' },
  glow: {
    position: 'absolute',
    end: -36,
    top: -36,
    width: 132,
    height: 132,
    borderRadius: 66,
    opacity: 0.08,
  },
});
