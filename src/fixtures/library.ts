import type { LibraryEntry, Shelf } from '@/types';

export const library: Record<string, LibraryEntry> = {
  b1: { bookId: 'b1', status: 'cur', page: 106, started: '2026-09-02', added: '2026-08-28' },
  b2: { bookId: 'b2', status: 'cur', page: 120, started: '2026-09-14', added: '2026-09-10' },
  b8: { bookId: 'b8', status: 'want', added: '2026-09-20' },
  b4: { bookId: 'b4', status: 'want', added: '2026-09-01' },
  b6: { bookId: 'b6', status: 'want', added: '2026-08-15' },
  b14: {
    bookId: 'b14',
    status: 'read',
    started: '2026-08-10',
    finished: '2026-09-05',
    added: '2026-08-01',
    myRating: 5,
  },
  b13: {
    bookId: 'b13',
    status: 'read',
    started: '2026-07-20',
    finished: '2026-07-27',
    added: '2026-07-18',
    myRating: 5,
  },
  b12: {
    bookId: 'b12',
    status: 'read',
    started: '2026-06-25',
    finished: '2026-07-09',
    added: '2026-06-20',
    myRating: 4,
  },
  b3: {
    bookId: 'b3',
    status: 'read',
    started: '2026-06-01',
    finished: '2026-06-18',
    added: '2026-05-30',
    myRating: 5,
  },
  b7: {
    bookId: 'b7',
    status: 'read',
    started: '2026-04-10',
    finished: '2026-05-02',
    added: '2026-04-05',
    myRating: 4,
  },
  b11: {
    bookId: 'b11',
    status: 'read',
    started: '2026-02-12',
    finished: '2026-03-11',
    added: '2026-02-10',
    myRating: 5,
  },
  b9: {
    bookId: 'b9',
    status: 'read',
    started: '2026-01-03',
    finished: '2026-02-01',
    added: '2026-01-02',
    myRating: 4,
  },
};

export const shelves: Shelf[] = [
  { id: 's1', name: 'Summer 2026', bookIds: ['b3', 'b12', 'b13'] },
  { id: 's2', name: 'كتب أعود إليها', bookIds: ['b3', 'b11', 'b9'] },
  { id: 's3', name: 'Club picks', bookIds: ['b1', 'b2'] },
];

/** Yearly reading goal, in books. */
export const yearlyGoal = 10;
