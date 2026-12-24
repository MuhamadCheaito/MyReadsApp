import { books } from '@/fixtures/books';
import { highlights } from '@/fixtures/highlights';
import { library, yearlyGoal } from '@/fixtures/library';
import { type I18n, num } from '@/i18n';
import { months } from '@/i18n/units';

import { libraryIds } from './books';

const YEAR = 2026;
/** Share of the year that has passed on the design's date. */
const YEAR_ELAPSED = 8.9 / 12;

export function goalView(i18n: I18n) {
  const { t, fmt, count } = i18n;
  const done = libraryIds('read').length;
  const ahead = Math.round(done - yearlyGoal * YEAR_ELAPSED);
  const goalBooks = count(yearlyGoal, 'books');
  return {
    done,
    target: yearlyGoal,
    percent: Math.min(100, Math.round((done / yearlyGoal) * 100)),
    title: fmt(t.goalYear, { y: YEAR }),
    line: fmt(t.goalOf, { a: done, b: goalBooks }),
    row: fmt(t.goalRow, { n: goalBooks, y: YEAR }),
    pace: fmt(t.goalPace, { n: count(yearlyGoal - done, 'books') }),
    homeLine: fmt(t.homeSub, { a: done, b: goalBooks, y: YEAR }),
    finishLine: fmt(t.finGoal, { a: done, b: goalBooks, y: YEAR }),
    behind: ahead <= -1,
    status:
      ahead >= 1
        ? fmt(t.ahead, { n: count(ahead, 'books') })
        : ahead <= -1
          ? fmt(t.behind, { n: count(-ahead, 'books') })
          : t.onTrack,
  };
}

export function goalHint(n: number, { t, fmt }: I18n) {
  const fixed: Record<number, string> = { 6: t.gh6, 12: t.gh12, 24: t.gh24, 52: t.gh52 };
  return fixed[n] ?? fmt(t.ghX, { n: Math.max(1, Math.round(n / 12)) });
}

export function readingStats({ t, lang }: I18n) {
  const readIds = libraryIds('read');
  const pages =
    readIds.reduce((sum, id) => sum + books[id].pages, 0) +
    libraryIds('cur').reduce((sum, id) => sum + (library[id].page ?? 0), 0);
  const ratings = readIds.map((id) => library[id].myRating ?? 0).filter(Boolean);
  const perMonth = [4, 5, 6, 7, 8, 9].map((month) => ({
    label: months[lang][month - 1],
    count: readIds.filter((id) => Number(library[id].finished?.slice(5, 7)) === month).length,
    current: month === 9,
  }));
  const arabic = readIds.filter((id) => books[id].lang === 'ar').length;
  return {
    totals: [
      { label: t.booksRead, value: num(readIds.length) },
      { label: t.pagesRead, value: num(pages) },
      {
        label: t.avgRating,
        value: (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1),
      },
      { label: t.hlSaved, value: num(highlights.length) },
    ],
    perMonth,
    busiest: Math.max(...perMonth.map((month) => month.count), 1),
    arabicPercent: Math.round((arabic / readIds.length) * 100),
  };
}
