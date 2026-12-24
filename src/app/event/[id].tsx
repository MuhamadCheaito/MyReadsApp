import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { Box } from '@/components/box';
import { Button, Tap } from '@/components/button';
import { Alert, Badge, Grid, IconTile } from '@/components/display';
import { EventBanner } from '@/components/event-row';
import { Icon } from '@/components/icon';
import { ActionBar, Body, Header, HScroll, Screen } from '@/components/screen';
import { List, Row, Section } from '@/components/section';
import { Text } from '@/components/text';
import { events, eventTypes } from '@/fixtures/events';
import { useI18n } from '@/i18n';
import { addDays, dayOfMonth, daysBetween, DESIGN_TODAY, weekdayIndex } from '@/lib/dates';
import { eventView, longDay, timeRange } from '@/lib/events';
import { goBack } from '@/lib/navigation';
import type { IconName } from '@/theme/icon-paths';
import { colors } from '@/theme/tokens';
import type { BookEvent } from '@/types';

export default function EventScreen() {
  const i18n = useI18n();
  const { t, fmt, loc } = i18n;
  const { id, today = DESIGN_TODAY } = useLocalSearchParams<{ id: string; today?: string }>();
  const event = events[id] ?? events.e1;
  const view = eventView(event, today, i18n);
  const details: { icon: IconName; label: string; value: string; unconfirmed?: boolean }[] = [
    { icon: 'calendar', label: t.ev_dates, value: view.rangeWithLength },
    {
      icon: 'clock',
      label: t.ev_hours,
      value: view.hours ?? t.ev_notConf,
      unconfirmed: !view.hours,
    },
    { icon: 'pinMap', label: t.ev_venue, value: view.venueLabel },
    {
      icon: 'ticket',
      label: t.ev_entry,
      value: view.entry ?? t.ev_notConf,
      unconfirmed: !view.entry,
    },
    { icon: 'users', label: t.ev_org, value: loc(event.organiser) },
  ];
  return (
    <Screen>
      <Header
        border
        title={t.ev_eventT}
        onBack={() => goBack({ pathname: '/discover', params: { tab: 'events' } })}
      />
      <Body pb={24}>
        <Box px={20} pt={12} gap={12}>
          <EventBanner detail event={event} today={today} />
          {view.status === 'ended' && <Alert tone="warn" icon="clock" text={t.ev_endedB} />}
          {event.sample && <Alert tone="info" icon="info" text={t.ev_sampleNote} />}
        </Box>
        <Box px={20} pt={8}>
          {details.map((row) => (
            <Box key={row.label} row gap={12} py={8} align="flex-start">
              <IconTile icon={row.icon} />
              <Box fill gap={4}>
                <Text variant="cap" color="n600">
                  {row.label}
                </Text>
                <Text color={row.unconfirmed ? 'n600' : 'ink'}>{row.value}</Text>
              </Box>
            </Box>
          ))}
          <MapPlaceholder label={fmt(t.ev_mapAria, { v: view.venueLabel })} />
        </Box>
        {event.facts && (
          <Section title={t.ev_atFair} pt={16}>
            <Box px={20}>
              <Grid gap={8}>
                {event.facts.map((fact) => (
                  <View key={fact.icon} style={styles.fact}>
                    <Icon name={fact.icon} size={20} color="o700" />
                    <Text variant="label" style={{ flex: 1 }}>
                      {loc(fact.label)}
                    </Text>
                  </View>
                ))}
              </Grid>
            </Box>
          </Section>
        )}
        <Section title={t.ev_about} pt={16}>
          <Text variant="t1" style={{ paddingHorizontal: 20 }}>
            {loc(event.about)}
          </Text>
        </Section>
        {event.programme && <Programme event={event} today={today} />}
        {event.source && (
          <Text variant="cap" color="n600" style={{ paddingHorizontal: 20, paddingTop: 16 }}>
            {fmt(t.ev_srcL, { s: loc(event.source) })}
          </Text>
        )}
      </Body>
      <ActionBar>
        <Button variant="secondary" grow icon="share" label={t.ev_share} />
        {view.status !== 'ended' && <Button grow icon="mapFold" label={t.ev_directions} />}
      </ActionBar>
    </Screen>
  );
}

function Programme({ event, today }: { event: BookEvent; today: string }) {
  const i18n = useI18n();
  const { t, loc } = i18n;
  const days = Array.from({ length: daysBetween(event.start, event.end) + 1 }, (_, index) =>
    addDays(event.start, index),
  );
  const [day, setDay] = useState(days.includes(today) ? today : days[0]);
  const sessions = event.programme?.[day] ?? [];
  return (
    <Section title={t.ev_prog} pt={16} aside={<Badge label={t.ev_sample} />}>
      <Box px={20}>
        <Alert tone="warn" icon="alert" text={t.ev_progNote} />
      </Box>
      <HScroll>
        {days.map((iso) => {
          const selected = iso === day;
          return (
            <Tap
              key={iso}
              accessibilityLabel={longDay(iso, i18n)}
              accessibilityState={{ selected }}
              onPress={() => setDay(iso)}
              style={[styles.dayChip, selected && styles.daySelected]}>
              <Text
                variant="cap"
                color={selected ? 'i200' : 'n600'}
                center
                style={{ fontSize: 11 }}>
                {i18n.weekday(weekdayIndex(iso))}
              </Text>
              <Text
                weight="800"
                color={selected ? 'white' : 'n700'}
                center
                style={{ fontSize: 17, lineHeight: 22 }}>
                {dayOfMonth(iso)}
              </Text>
            </Tap>
          );
        })}
      </HScroll>
      {sessions.length > 0 ? (
        <List>
          {sessions.map((session) => (
            <Row key={`${session.time}-${session.title.en}`} top>
              <Text weight="600" style={{ width: 84 }}>
                {timeRange(session.time, undefined, i18n)}
              </Text>
              <Box fill gap={4}>
                <Text weight="500">{loc(session.title)}</Text>
                <Text variant="cap" color="n600">
                  {loc(eventTypes[session.type])}
                </Text>
              </Box>
            </Row>
          ))}
        </List>
      ) : (
        <Text color="n600" style={{ paddingHorizontal: 20 }}>
          {t.ev_progNone}
        </Text>
      )}
    </Section>
  );
}

/** Drawn stand-in from the design. A real map view replaces it later. */
function MapPlaceholder({ label }: { label: string }) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={styles.map}>
      <Svg width="100%" height="100%" viewBox="0 0 320 132" preserveAspectRatio="xMidYMid slice">
        <Rect width={320} height={132} fill="#EEF1EA" />
        <Path d="M0 0h96c-10 30-4 62 8 92 6 16 4 30-4 40H0z" fill="#CFE3EA" />
        <Path
          d="M104 0c-8 34 0 70 12 132M150 0v132M210 0c-6 44-2 88 6 132M96 40h224M110 92h210"
          stroke="#FFFFFF"
          strokeWidth={7}
          fill="none"
        />
        <Path d="M248 10h44v24h-44zM230 104h40v20h-40zM164 54h30v28h-30z" fill="#DDE3D7" />
        <G transform="translate(160 66)">
          <Path d="M0 18s-14-12-14-23a14 14 0 0 1 28 0C14 6 0 18 0 18z" fill={colors.i600} />
          <Circle cx={0} cy={-5} r={5} fill="#fff" />
        </G>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  fact: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: colors.o50,
  },
  dayChip: {
    minWidth: 52,
    minHeight: 56,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.n300,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  daySelected: { backgroundColor: colors.i900, borderColor: colors.i900 },
  map: {
    height: 132,
    marginTop: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.n200,
    overflow: 'hidden',
  },
});
