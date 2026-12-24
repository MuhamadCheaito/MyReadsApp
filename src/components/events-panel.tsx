import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { cities, countries, eventTypeOrder, eventTypes } from '@/fixtures/events';
import { useI18n } from '@/i18n';
import { monthsLong, weekdayInitials } from '@/i18n/units';
import { addDays, dayOfMonth, shiftMonth, weekdayIndex } from '@/lib/dates';
import {
  countryName,
  eventsIn,
  filterEvents,
  groupEvents,
  HOME_COUNTRY,
  longDay,
  upcomingCount,
  type EventWhen,
} from '@/lib/events';
import { useRouteState } from '@/lib/navigation';
import { useToggleSet } from '@/lib/use-toggle-set';
import { colors } from '@/theme/tokens';
import type { BookEvent, EventTypeId } from '@/types';

import { Box } from './box';
import { Button, IconButton, Tap } from './button';
import { Chip, ChipGroup, RadioRow, Segmented, SwitchRow } from './controls';
import { Badge, EmptyState } from './display';
import { EventRow } from './event-row';
import { Icon } from './icon';
import { Overlay, Sheet, useOverlay } from './overlay';
import { Body, HScroll } from './screen';
import { List, Section } from './section';
import { Text } from './text';

/** The Events half of Discover: country, filters, and a list or calendar. */
export function EventsPanel({ today }: { today: string }) {
  const i18n = useI18n();
  const { t, fmt, count } = i18n;
  const [country, setCountry] = useRouteState<string>('country', HOME_COUNTRY);
  const [when, setWhen] = useRouteState<EventWhen>('when', 'any');
  const [view, setView] = useRouteState<'list' | 'calendar'>('events', 'list');
  const [free, setFree] = useState(false);
  const [types, toggleType, setTypes] = useToggleSet<EventTypeId>([]);
  const [cityIds, toggleCity, setCities] = useToggleSet<string>([]);
  const { overlay, open, close } = useOverlay<'eventFilters' | 'eventCountry'>();

  const listed = eventsIn(country);
  const matching = filterEvents(country, { when, free, types, cities: cityIds }, today);
  const filterCount = types.length + cityIds.length + (free ? 1 : 0);
  const upcoming = matching.filter((event) => event.end >= today).length;
  const cityOptions = Object.values(cities).filter((city) => city.countryId === country);
  const clearFilters = () => {
    setTypes([]);
    setCities([]);
    setFree(false);
  };

  return (
    <>
      <Body pb={24}>
        <Box row gap={8} pt={4} style={{ paddingStart: 8, paddingEnd: 16 }}>
          <Button
            variant="neutral"
            compact
            icon="pinMap"
            iconSize={20}
            onPress={() => open('eventCountry')}
            style={{ flexGrow: 1, flexShrink: 1, justifyContent: 'flex-start' }}>
            <Text weight="600" color="n700" style={{ flexShrink: 1 }}>
              {fmt(t.ev_in, { c: countryName(country, i18n) })}
            </Text>
            <Icon name="chevD" size={16} />
          </Button>
          <Segmented
            style={{ width: 100 }}
            options={[
              { value: 'list', label: t.ev_list, icon: 'list' },
              { value: 'calendar', label: t.ev_cal, icon: 'calendar' },
            ]}
            value={view}
            onChange={setView}
          />
        </Box>
        <HScroll gap={8} style={{ paddingVertical: 8 }}>
          <Chip
            compact
            icon="sliders"
            label={t.ev_filters}
            selected={filterCount > 0}
            onPress={() => open('eventFilters')}
            trailing={filterCount > 0 && <Badge label={String(filterCount)} tone="orange" />}
          />
          {(['any', 'week', 'month'] as const).map((value) => (
            <Chip
              key={value}
              compact
              label={{ any: t.ev_any, week: t.ev_week, month: t.ev_month }[value]}
              selected={when === value}
              onPress={() => setWhen(value)}
            />
          ))}
          <Chip compact label={t.ev_free} selected={free} onPress={() => setFree(!free)} />
        </HScroll>

        {listed.length === 0 && (
          <EmptyState
            pt={48}
            icon="calendar"
            title={fmt(t.ev_noCountryT, { c: countryName(country, i18n) })}
            body={t.ev_noCountryB}>
            <Button
              variant="secondary"
              label={t.ev_changeCountry}
              onPress={() => open('eventCountry')}
            />
          </EmptyState>
        )}
        {view === 'calendar' ? (
          <Calendar matching={matching} today={today} />
        ) : (
          <>
            {groupEvents(matching, today, i18n).map((group) => (
              <Section key={group.id} title={group.label} pt={12}>
                <List>
                  {group.items.map((event) => (
                    <EventRow key={event.id} event={event} today={today} />
                  ))}
                </List>
              </Section>
            ))}
            {listed.length > 0 && matching.length === 0 && (
              <EmptyState pt={48} icon="sliders" title={t.ev_noneT} body={t.ev_noneB}>
                <Button
                  variant="secondary"
                  label={t.ev_clear}
                  onPress={() => {
                    clearFilters();
                    setWhen('any');
                  }}
                />
              </EmptyState>
            )}
          </>
        )}
      </Body>

      <Overlay visible={!!overlay} onClose={close}>
        {overlay === 'eventCountry' && (
          <Sheet title={t.ev_country} onClose={close}>
            {countries.map((item) => {
              const total = upcomingCount(item.id, today);
              return (
                <RadioRow
                  key={item.id}
                  label={i18n.loc(item.label)}
                  sublabel={
                    total ? count(total, 'events') : i18n.rtl ? 'لا فعاليات بعد' : 'No events yet'
                  }
                  selected={item.id === country}
                  onPress={() => {
                    clearFilters();
                    setCountry(item.id);
                    close();
                  }}
                />
              );
            })}
            <Text variant="cap" color="n600" style={{ paddingTop: 8 }}>
              {t.ev_countryHint}
            </Text>
          </Sheet>
        )}
        {overlay === 'eventFilters' && (
          <Sheet
            title={t.ev_filters}
            onClose={close}
            gap={16}
            headerAction={
              <Button variant="tertiary" compact label={t.ev_clear} onPress={clearFilters} />
            }
            footer={
              <Button
                grow
                label={fmt(t.ev_show, { n: count(upcoming, 'events') })}
                onPress={close}
              />
            }>
            <Box gap={8}>
              <Text weight="600">{t.ev_type}</Text>
              <ChipGroup>
                {eventTypeOrder
                  .filter((type) => listed.some((event) => event.type === type))
                  .map((type) => (
                    <Chip
                      key={type}
                      check
                      label={i18n.loc(eventTypes[type])}
                      selected={types.includes(type)}
                      onPress={() => toggleType(type)}
                    />
                  ))}
              </ChipGroup>
            </Box>
            {cityOptions.length > 1 && (
              <Box gap={8}>
                <Text weight="600">{t.ev_city}</Text>
                <ChipGroup>
                  {cityOptions.map((city) => (
                    <Chip
                      key={city.id}
                      check
                      label={i18n.loc(city.label)}
                      selected={cityIds.includes(city.id)}
                      onPress={() => toggleCity(city.id)}
                    />
                  ))}
                </ChipGroup>
              </Box>
            )}
            <SwitchRow title={t.ev_freeOnly} on={free} onPress={() => setFree(!free)} />
          </Sheet>
        )}
      </Overlay>
    </>
  );
}

function Calendar({ matching, today }: { matching: BookEvent[]; today: string }) {
  const i18n = useI18n();
  const { t, lang } = i18n;
  const [month, setMonth] = useRouteState<string>('month', today.slice(0, 7));
  const [chosenDay, setDay] = useRouteState<string>('day', '');
  const day = chosenDay || (month === today.slice(0, 7) ? today : `${month}-01`);

  const eventsOn = (iso: string) =>
    matching.filter((event) => iso >= event.start && iso <= event.end);
  const first = `${month}-01`;
  const gridStart = addDays(first, -((weekdayIndex(first) + 6) % 7));
  const weeks = [0, 1, 2, 3, 4, 5]
    .map((week) => [0, 1, 2, 3, 4, 5, 6].map((offset) => addDays(gridStart, week * 7 + offset)))
    .filter((week, index) => index < 5 || week.some((iso) => iso.startsWith(month)));
  const turnPage = (by: number) => {
    setMonth(shiftMonth(month, by));
    setDay('');
  };
  const dayEvents = eventsOn(day);

  return (
    <>
      <Box px={12} pt={4}>
        <Box row justify="space-between">
          <IconButton icon="chevL" flip label={t.ev_prevMonth} onPress={() => turnPage(-1)} />
          <Text variant="h3">{`${monthsLong[lang][Number(month.slice(5)) - 1]} ${month.slice(0, 4)}`}</Text>
          <IconButton icon="chevR" flip label={t.ev_nextMonth} onPress={() => turnPage(1)} />
        </Box>
        <Box row gap={2}>
          {weekdayInitials[lang].map((initial, index) => (
            <Text
              key={index}
              variant="cap"
              weight="700"
              color="n600"
              center
              style={{ flex: 1, paddingVertical: 6 }}>
              {initial}
            </Text>
          ))}
        </Box>
        <Box gap={2}>
          {weeks.map((week) => (
            <Box key={week[0]} row gap={2}>
              {week.map((iso) => {
                const selected = iso === day;
                const hasEvents = eventsOn(iso).length > 0;
                return (
                  <Tap
                    key={iso}
                    accessibilityLabel={
                      hasEvents
                        ? `${longDay(iso, i18n)}, ${i18n.count(eventsOn(iso).length, 'events')}`
                        : longDay(iso, i18n)
                    }
                    accessibilityState={{ selected }}
                    onPress={() => {
                      setDay(iso);
                      if (!iso.startsWith(month)) setMonth(iso.slice(0, 7));
                    }}
                    style={[
                      styles.day,
                      iso === today && styles.today,
                      selected && styles.selected,
                    ]}>
                    <Text
                      weight={iso === today ? '800' : '600'}
                      color={selected ? 'white' : iso.startsWith(month) ? 'ink' : 'n400'}
                      center>
                      {dayOfMonth(iso)}
                    </Text>
                    {hasEvents && (
                      <View style={[styles.dot, selected && { backgroundColor: colors.o500 }]} />
                    )}
                  </Tap>
                );
              })}
            </Box>
          ))}
        </Box>
      </Box>
      <Section title={longDay(day, i18n)} pt={8}>
        {dayEvents.length > 0 ? (
          <List>
            {dayEvents.map((event) => (
              <EventRow key={event.id} event={event} today={today} />
            ))}
          </List>
        ) : (
          <Text color="n600" style={{ paddingHorizontal: 20 }}>
            {t.ev_dayNone}
          </Text>
        )}
      </Section>
    </>
  );
}

const styles = StyleSheet.create({
  day: { flex: 1, minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  today: { borderWidth: 1.5, borderColor: colors.n400 },
  selected: { backgroundColor: colors.i900, borderWidth: 0 },
  dot: {
    position: 'absolute',
    bottom: 5,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.o600,
  },
});
