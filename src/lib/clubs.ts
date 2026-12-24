import type { Tone } from '@/components/display';
import { clubs } from '@/fixtures/clubs';
import { users } from '@/fixtures/people';
import { shops } from '@/fixtures/shops';
import type { I18n } from '@/i18n';
import type { Club, Membership } from '@/types';

export const membershipTones: Record<Membership, Tone> = {
  none: 'neutral',
  joined: 'green',
  owner: 'orange',
  pending: 'amber',
  declined: 'red',
};

export function membershipLabel(membership: Membership, { t }: I18n) {
  const labels: Record<Membership, string> = {
    none: '',
    joined: t.joined,
    owner: t.owner,
    pending: t.requestPending,
    declined: t.requestDeclined,
  };
  return labels[membership];
}

/** `membership` lets the state gallery show a club as it looks before and after joining. */
export function clubView(id: string, i18n: I18n, membership?: Membership) {
  const club: Club = clubs[id] ?? clubs.c1;
  const { t } = i18n;
  const state = membership ?? club.membership;
  const isMember = state === 'joined' || state === 'owner';
  const members = i18n.count(club.memberCount, 'members');
  const language = i18n.langName(club.lang);
  const privacy = club.isPrivate ? t.privateC : t.publicC;
  return {
    ...club,
    membership: state,
    isMember,
    canRead: isMember || !club.isPrivate,
    owner: users[club.ownerId],
    shop: shops[club.id] ?? { mode: 'none' as const, clubId: club.id },
    members,
    language,
    privacy,
    meta: `${members} · ${language} · ${privacy}`,
    scheduleLabel: i18n.loc(club.schedule),
  };
}

export type ClubView = ReturnType<typeof clubView>;
