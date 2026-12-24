import { authors, bookOrder, books, genres } from '@/fixtures/books';
import { clubOrder, clubs } from '@/fixtures/clubs';
import { cities, eventOrder, events, eventTypes } from '@/fixtures/events';
import type { GenreId } from '@/types';

/** Ignores case, Arabic diacritics and common letter variants, so either spelling matches. */
export const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[’'`]/g, '')
    .trim();

const matches = (query: string, ...fields: string[]) => normalize(fields.join(' ')).includes(query);

export const bookMatches = (id: string, query: string) => {
  const book = books[id];
  const author = authors[book.authorId];
  return matches(normalize(query), book.title, author.name, author.altName);
};

export function searchAll(rawQuery: string) {
  const query = normalize(rawQuery);
  if (!query) return { books: [], authors: [], clubs: [], events: [], total: 0 };
  const result = {
    books: bookOrder.filter((id) => {
      const book = books[id];
      const author = authors[book.authorId];
      const names = book.genres.flatMap((genre) => [
        genres[genre].label.en,
        genres[genre].label.ar,
      ]);
      return matches(query, book.title, author.name, author.altName, ...names);
    }),
    authors: Object.keys(authors).filter((id) =>
      matches(query, authors[id].name, authors[id].altName),
    ),
    clubs: clubOrder.filter((id) =>
      matches(query, clubs[id].name, clubs[id].description, books[clubs[id].bookId].title),
    ),
    events: eventOrder.filter((id) => {
      const event = events[id];
      const parts = [event.name, event.venue, cities[event.cityId].label, eventTypes[event.type]];
      return matches(query, ...parts.flatMap((part) => [part.en, part.ar]));
    }),
  };
  return {
    ...result,
    total: result.books.length + result.authors.length + result.clubs.length + result.events.length,
  };
}

export type BookFilters = { genres: GenreId[]; lang: 'any' | 'ar' | 'en'; rating: number };
export const noFilters: BookFilters = { genres: [], lang: 'any', rating: 0 };

export const applyFilters = (ids: string[], filters: BookFilters) =>
  ids.filter((id) => {
    const book = books[id];
    return (
      (!filters.genres.length || book.genres.some((genre) => filters.genres.includes(genre))) &&
      (filters.lang === 'any' || book.lang === filters.lang) &&
      book.rating >= filters.rating
    );
  });
