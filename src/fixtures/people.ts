import type { User } from '@/types';

export const users: Record<string, User> = {
  me: {
    id: 'me',
    name: 'Lina Haddad',
    handle: 'lina.reads',
    color: '#C2540A',
    initials: 'LH',
    bio: 'Reading my way through Arabic classics — وبعض الخيال العلمي أيضًا.',
  },
  u1: {
    id: 'u1',
    name: 'عمر خليل',
    handle: 'omar.k',
    color: '#3B3486',
    initials: 'ع',
    bio: 'أقرأ ببطء وأكتب مراجعات أطول من اللازم.',
  },
  u2: {
    id: 'u2',
    name: 'Maya Saab',
    handle: 'mayasaab',
    color: '#7A2E3A',
    initials: 'MS',
    bio: 'Translator. Club host. Always carrying two books.',
  },
  u3: {
    id: 'u3',
    name: 'سارة المصري',
    handle: 'sara.m',
    color: '#5B3A29',
    initials: 'س',
    bio: 'منظمة نادي بيروت للقراءة.',
  },
  u4: {
    id: 'u4',
    name: 'Karim Nassar',
    handle: 'karim.n',
    color: '#2E3A6E',
    initials: 'KN',
    bio: '',
    isPrivate: true,
  },
  u5: { id: 'u5', name: 'نور', handle: 'nour_reads', color: '#4F5D2F', initials: 'ن', bio: '' },
  u6: { id: 'u6', name: 'Rami Aoun', handle: 'rami.a', color: '#8C3B1F', initials: 'RA', bio: '' },
  u7: { id: 'u7', name: 'هالة', handle: 'hala', color: '#0F4C45', initials: 'هـ', bio: '' },
};

/** The seeded reader the prototype is signed in as. */
export const me = users.me;
