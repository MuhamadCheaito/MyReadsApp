import { cities, countries, eventOrder, events, eventTypes } from '@/fixtures/events';
import type { I18n } from '@/i18n';
import type { Tone } from '@/components/display';
import type { BookEvent, EventTypeId } from '@/types';

import { addDays, dayOfMonth, daysBetween, weekdayIndex } from './dates';

export const HOME_COUNTRY = 'lb';
export type EventWhen = 'any' | 'week' | 'month';
export type EventFilters = {
  when: EventWhen;
  free: boolean;
  types: EventTypeId[];
  cities: string[];
};

export const countryOf = (event: BookEvent) => cities[event.cityId].countryId;
export const eventsIn = (countryId: string) =>
  eventOrder.map((id) => events[id]).filter((event) => countryOf(event) === countryId);

export type EventStatus = 'soon' | 'live' | 'ended';
export const eventStatus = (event: BookEvent, today: string): EventStatus =>
  today > event.end ? 'ended' : today >= event.start ? 'live' : 'soon';

export const longDay = (iso: string, i18n: I18n) =>
  `${i18n.weekday(weekdayIndex(iso))} ${dayOfMonth(iso)} ${i18n.month(iso)}`;

function clock(time: string) {
  const [hours, minutes] = time.split(':');
  const hour = Number(hours);
  return { text: `${hour % 12 || 12}:${minutes}`, pm: hour >= 12 };
}

export function timeRange(from: string, to: string | undefined, { rtl }: I18n) {
  const suffix = (pm: boolean) => (rtl ? (pm ? ' مساءً' : ' صباحًا') : pm ? ' pm' : ' am');
  const start = clock(from);
  if (!to) return start.text + suffix(start.pm);
  const end = clock(to);
  return start.pm === end.pm
    ? `${start.text}–${end.text}${suffix(end.pm)}`
    : `${start.text}${suffix(start.pm)} – ${end.text}${suffix(end.pm)}`;
}

function dateRange({ start, end }: BookEvent, i18n: I18n) {
  const year = end.slice(0, 4);
  if (start === end) return `${longDay(start, i18n)} ${year}`;
  if (start.slice(0, 7) === end.slice(0, 7))
    return `${dayOfMonth(start)}–${dayOfMonth(end)} ${i18n.month(end)} ${year}`;
  return `${dayOfMonth(start)} ${i18n.month(start)} – ${dayOfMonth(end)} ${i18n.month(end)} ${year}`;
}

export function eventView(event: BookEvent, today: string, i18n: I18n) {
  const { t, fmt, loc } = i18n;
  const status = eventStatus(event, today);
  const daysAway = daysBetween(today, event.start);
  const multiDay = event.start !== event.end;
  const range = dateRange(event, i18n);
  const hours = event.from ? timeRange(event.from, event.to, i18n) : undefined;
  const length = daysBetween(event.start, event.end) + 1;
  const statusLabel =
    status === 'ended'
      ? t.ev_ended
      : status === 'live'
        ? fmt(t.ev_live, { d: i18n.date(event.end, true) })
        : daysAway === 0
          ? t.ev_today
          : daysAway === 1
            ? t.ev_tomorrow
            : fmt(t.ev_inDays, { n: i18n.rtl ? i18n.count(daysAway, 'days') : daysAway });
  const statusTone: Tone =
    status === 'live' ? 'green' : status === 'soon' && daysAway <= 7 ? 'orange' : 'neutral';
  const typeLabel = loc(eventTypes[event.type]);
  return {
    ...event,
    status,
    statusLabel,
    statusTone,
    typeLabel,
    nameLabel: loc(event.name),
    venueLabel: loc(event.venue),
    meta: `${typeLabel} · ${loc(cities[event.cityId].label)}`,
    range,
    rangeWithLength: multiDay ? `${range} · ${i18n.count(length, 'days')}` : range,
    when: multiDay ? range : longDay(event.start, i18n) + (hours ? ` · ${hours}` : ''),
    hours,
    entry: event.free === null ? undefined : event.free ? t.ev_freeL : t.ev_paid,
  };
}

export type EventView = ReturnType<typeof eventView>;

const byStart = (a: BookEvent, b: BookEvent) => a.start.localeCompare(b.start);

export function filterEvents(countryId: string, filters: EventFilters, today: string) {
  const weekEnd = addDays(today, 6);
  const month = today.slice(0, 7);
  return eventsIn(countryId)
    .filter((event) => {
      if (filters.free && event.free !== true) return false;
      if (filters.types.length && !filters.types.includes(event.type)) return false;
      if (filters.cities.length && !filters.cities.includes(event.cityId)) return false;
      if (filters.when === 'week') return event.start <= weekEnd && event.end >= today;
      if (filters.when === 'month') return event.start.slice(0, 7) <= month && event.end >= today;
      return true;
    })
    .sort(byStart);
}

export function groupEvents(list: BookEvent[], today: string, { t }: I18n) {
  const weekEnd = addDays(today, 6);
  const groupOf = (event: BookEvent) => {
    const status = eventStatus(event, today);
    if (status === 'ended') return 'past';
    if (status === 'live') return 'now';
    if (event.start <= weekEnd) return 'week';
    return event.start.slice(0, 7) === today.slice(0, 7) ? 'month' : 'later';
  };
  const groups = [
    { id: 'now', label: t.ev_gNow },
    { id: 'week', label: t.ev_gWeek },
    { id: 'month', label: t.ev_gMonth },
    { id: 'later', label: t.ev_gLater },
    { id: 'past', label: t.ev_gPast },
  ];
  return groups
    .map((group) => {
      const items = list.filter((event) => groupOf(event) === group.id);
      return { ...group, items: group.id === 'past' ? items.reverse() : items };
    })
    .filter((group) => group.items.length > 0);
}

/** The biggest upcoming event in the reader's country, then the next two. */
export function homeEvents(today: string) {
  const upcoming = eventsIn(HOME_COUNTRY)
    .filter((event) => eventStatus(event, today) !== 'ended')
    .sort(byStart);
  const featured = upcoming.find((event) => event.featured) ?? upcoming[0];
  return { featured, more: upcoming.filter((event) => event !== featured).slice(0, 2) };
}

export const upcomingCount = (countryId: string, today: string) =>
  eventsIn(countryId).filter((event) => eventStatus(event, today) !== 'ended').length;

export const countryName = (id: string, i18n: I18n) => {
  const country = countries.find((item) => item.id === id);
  return country ? i18n.loc(country.label) : '';
};
