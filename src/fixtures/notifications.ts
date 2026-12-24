import type { Href } from 'expo-router';

import { clubs } from '@/fixtures/clubs';
import { users } from '@/fixtures/people';
import type { I18n } from '@/i18n';
import type { IconName } from '@/theme/icon-paths';
import type { Ago, Localized } from '@/types';

export type Notification = {
  id: string;
  isNew?: boolean;
  userId?: string;
  icon: IconName;
  tone?: 'red' | 'orange' | 'indigo';
  text: Localized;
  subject: string;
  tail: Localized;
  detail?: string;
  ago: Ago;
  href: Href;
};

const stop: Localized = { en: '.', ar: '.' };

export const notifications: Notification[] = [
  {
    id: 'n1',
    isNew: true,
    userId: 'u1',
    icon: 'msg',
    text: { en: 'commented on your review of', ar: 'علّق على مراجعتك لكتاب' },
    subject: 'Pride and Prejudice',
    tail: stop,
    detail: 'مشهد عرض السيد كولينز يضحكني في كل مرة.',
    ago: 'm5',
    href: { pathname: '/review/[id]', params: { id: 'r4' } },
  },
  {
    id: 'n2',
    isNew: true,
    icon: 'x',
    tone: 'red',
    text: { en: 'Your request to join', ar: 'لم تتم الموافقة على طلب انضمامك إلى' },
    subject: clubs.c4.name,
    tail: { en: ' wasn’t approved.', ar: '.' },
    ago: 'h1',
    href: { pathname: '/club/[id]', params: { id: 'c4' } },
  },
  {
    id: 'n3',
    isNew: true,
    icon: 'userPlus',
    tone: 'orange',
    text: { en: '3 people asked to join', ar: '3 أشخاص طلبوا الانضمام إلى' },
    subject: 'Classics Slow Read',
    tail: stop,
    ago: 'h3',
    href: { pathname: '/club/[id]/members', params: { id: 'c2' } },
  },
  {
    id: 'n8',
    isNew: true,
    icon: 'box',
    tone: 'indigo',
    text: { en: 'Your order', ar: 'طلبك' },
    subject: 'MR-24802',
    tail: { en: ' is ready for pickup.', ar: ' جاهز للاستلام.' },
    ago: 'h2',
    href: { pathname: '/orders/[id]', params: { id: 'MR-24802' } },
  },
  {
    id: 'n4',
    icon: 'msg',
    tone: 'indigo',
    text: { en: 'New discussion in', ar: 'نقاش جديد في' },
    subject: clubs.c1.name,
    tail: { en: '', ar: '' },
    detail: 'الفصل الأول: لماذا عاد الراوي؟',
    ago: 'h5',
    href: { pathname: '/thread/[id]', params: { id: 't1' } },
  },
  {
    id: 'n5',
    userId: 'u2',
    icon: 'heart',
    text: { en: 'liked your highlight from', ar: 'أُعجبت باقتباسك من' },
    subject: 'The Prophet',
    tail: stop,
    ago: 'd1',
    href: { pathname: '/highlight/[id]', params: { id: 'h1' } },
  },
  {
    id: 'n6',
    icon: 'check',
    tone: 'indigo',
    text: { en: 'Your request to join', ar: 'تمت الموافقة على طلب انضمامك إلى' },
    subject: clubs.c1.name,
    tail: { en: ' was approved.', ar: '.' },
    ago: 'd2',
    href: { pathname: '/club/[id]', params: { id: 'c1' } },
  },
  {
    id: 'n7',
    icon: 'book',
    text: { en: 'Your book submission', ar: 'أُضيف الكتاب الذي اقترحته' },
    subject: 'رحلة ابن بطوطة',
    tail: { en: ' is now in the catalog.', ar: ' إلى الفهرس.' },
    ago: 'd2',
    href: '/search',
  },
];

export const unreadCount = notifications.filter((item) => item.isNew).length;

/** "From your clubs" on Home. */
export function homeActivity({ rtl, ago, date }: I18n) {
  return [
    {
      id: 'a1',
      square: true,
      color: clubs.c1.bg,
      initials: clubs.c1.initial,
      who: clubs.c1.name,
      what: rtl ? ' · نقاش جديد' : ' · new discussion',
      subject: 'الفصل الأول: لماذا عاد الراوي؟',
      time: ago('h5'),
      href: { pathname: '/thread/[id]', params: { id: 't1' } } as Href,
    },
    {
      id: 'a2',
      square: false,
      color: users.u1.color,
      initials: users.u1.initials,
      who: users.u1.name,
      what: rtl ? ' كتب مراجعة عن' : ' reviewed',
      subject: 'موسم الهجرة إلى الشمال · ★ 5',
      time: date('2026-09-21', true),
      href: { pathname: '/review/[id]', params: { id: 'r1' } } as Href,
    },
    {
      id: 'a3',
      square: false,
      color: clubs.c2.bg,
      initials: clubs.c2.initial,
      who: clubs.c2.name,
      what: rtl ? ' · 3 طلبات انضمام' : ' · 3 join requests',
      subject: rtl ? 'أنت تدير هذا النادي' : 'You manage this club',
      time: ago('h3'),
      href: { pathname: '/club/[id]/members', params: { id: 'c2' } } as Href,
    },
  ];
}
