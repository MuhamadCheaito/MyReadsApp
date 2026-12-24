import { authors, bookOrder, books, genres } from '@/fixtures/books';
import { library } from '@/fixtures/library';
import { type I18n, num } from '@/i18n';
import type { IconName } from '@/theme/icon-paths';
import type { Book, GenreId, LibraryEntry, ReadingStatus } from '@/types';

import { DESIGN_TODAY } from './dates';
import { type Direction, directionOf, isArabic } from './text-direction';

export const statusIcons: Record<ReadingStatus, IconName> = {
  want: 'bookmark',
  cur: 'bookOpen',
  read: 'checkCircle',
};

export const statusLabels = ({ t }: I18n): Record<ReadingStatus, string> => ({
  want: t.wantToRead,
  cur: t.curReading,
  read: t.read,
});

/** A book with its author, library entry and labels resolved for the current language. */
export function bookView(id: string, i18n: I18n) {
  const book: Book = books[id] ?? books.b10;
  const entry: LibraryEntry | undefined = library[book.id];
  const { t, fmt } = i18n;
  const percent =
    entry?.status === 'cur'
      ? Math.round(((entry.page ?? 0) / book.pages) * 100)
      : entry?.status === 'read'
        ? 100
        : 0;
  return {
    ...book,
    entry,
    status: entry?.status,
    author: authors[book.authorId].name,
    dir: directionOf(book.lang) as Direction,
    rtl: book.lang === 'ar',
    langLabel: i18n.langName(book.lang),
    yearLabel: i18n.loc(book.year),
    ratingText: book.rating.toFixed(1),
    percent,
    progressLine: fmt(t.pageLine, { p: entry?.page ?? 0, n: book.pages, pct: percent }),
    statusLabel: entry ? statusLabels(i18n)[entry.status] : t.wantToRead,
    statusIcon: entry ? statusIcons[entry.status] : ('plus' as IconName),
    translatedLabel: book.translatedFrom
      ? fmt(t.translatedFrom, { l: i18n.langName(book.translatedFrom) })
      : '',
    countsLine:
      i18n.lang === 'en'
        ? fmt(t.ratingsReviews, { a: num(book.ratingCount), b: num(book.reviewCount) })
        : `${i18n.count(book.ratingCount, 'ratings')} · ${i18n.count(book.reviewCount, 'reviews')}`,
    startedDate: i18n.date(entry?.started ?? DESIGN_TODAY),
    finishedDate: i18n.date(entry?.finished ?? DESIGN_TODAY),
  };
}

export type BookView = ReturnType<typeof bookView>;

export const bookViews = (ids: string[], i18n: I18n) => ids.map((id) => bookView(id, i18n));

export function authorView(id: string, i18n: I18n) {
  const author = authors[id] ?? authors.au1;
  const bookIds = bookOrder.filter((bookId) => books[bookId].authorId === author.id);
  const role = i18n.loc(author.role);
  return {
    ...author,
    bookIds,
    initial: author.name.replace(/^(ال)/, '').slice(0, 1),
    dir: (isArabic(author.name) ? 'rtl' : 'ltr') as Direction,
    roleLabel: role,
    meta: `${role} · ${i18n.count(bookIds.length, 'books')}`,
    averageRating: (
      bookIds.reduce((sum, bookId) => sum + books[bookId].rating, 0) / bookIds.length
    ).toFixed(1),
  };
}

export type AuthorView = ReturnType<typeof authorView>;

export const booksInGenre = (genre: GenreId, lang: string) =>
  bookOrder.filter(
    (id) => books[id].genres.includes(genre) && (lang === 'any' || books[id].lang === lang),
  );

export const genreLabel = (id: GenreId, i18n: I18n) => i18n.loc(genres[id].label);

export const libraryIds = (status: ReadingStatus) =>
  Object.keys(library).filter((id) => library[id].status === status);
