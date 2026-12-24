import { router, useLocalSearchParams } from 'expo-router';
import { type ReactNode, useState } from 'react';

import { BookResultRow } from '@/components/book-rows';
import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { ClubRow } from '@/components/club-row';
import { Chip, ChipGroup, Segmented, TabStrip } from '@/components/controls';
import { Avatar, Badge, Card, EmptyState, IconTile } from '@/components/display';
import { EventRow } from '@/components/event-row';
import { SearchField } from '@/components/fields';
import { ChevronEnd, Icon, Star } from '@/components/icon';
import { Overlay, Sheet, useOverlay } from '@/components/overlay';
import { Body, BottomInset, Header, HScroll, Screen } from '@/components/screen';
import { List, Row } from '@/components/section';
import { BookSheets, type BookSheetName } from '@/components/sheets/book-sheets';
import { Text } from '@/components/text';
import { events } from '@/fixtures/events';
import { useI18n } from '@/i18n';
import { authorView, bookView, genreLabel } from '@/lib/books';
import { clubView, membershipLabel, membershipTones } from '@/lib/clubs';
import { DESIGN_TODAY } from '@/lib/dates';
import { goBack, useRouteState } from '@/lib/navigation';
import { applyFilters, type BookFilters, noFilters, searchAll } from '@/lib/search';
import type { GenreId } from '@/types';

type ResultTab = 'books' | 'authors' | 'clubs' | 'events';
const filterGenres: GenreId[] = ['lit', 'cls', 'poe', 'his', 'sci', 'phi', 'rom', 'hst'];

export default function ResultsScreen() {
  const i18n = useI18n();
  const { t, fmt, count } = i18n;
  const { q = '' } = useLocalSearchParams<{ q?: string }>();
  const hits = searchAll(q);
  const firstTab: ResultTab = hits.books.length
    ? 'books'
    : hits.authors.length
      ? 'authors'
      : hits.clubs.length
        ? 'clubs'
        : 'events';
  const [tab, setTab] = useRouteState<ResultTab>('tab', firstTab);
  const [filters, setFilters] = useState<BookFilters>(noFilters);
  const { overlay, open, close } = useOverlay<'filters' | BookSheetName>();
  const [bookId, setBookId] = useState('b1');

  const editQuery = () => router.push({ pathname: '/search', params: { q } });
  const addBook = () => router.push({ pathname: '/add-book', params: { title: q } });
  const searchHeader = (
    <Header style={{ paddingEnd: 12 }} onBack={() => goBack('/search')}>
      <SearchField value={q} onPress={editQuery} />
    </Header>
  );

  if (hits.total === 0) {
    return (
      <Screen>
        {searchHeader}
        <Body pb={24}>
          <EmptyState pb={20} icon="search" title={fmt(t.noResTitle, { q })} body={t.noResSub} />
          <Box px={20} gap={8}>
            {[t.tip1, t.tip2, t.tip3].map((tip) => (
              <Box key={tip} row gap={8}>
                <Icon name="check" size={20} color="i700" />
                <Text color="n600" style={{ flex: 1 }}>
                  {tip}
                </Text>
              </Box>
            ))}
            <Card tone="soft" style={{ marginTop: 16 }}>
              <Text variant="h3">{t.cantFind}</Text>
              <Text color="n600">{t.cantFindSub}</Text>
              <Button icon="plus" label={t.addBookToCatalog} onPress={addBook} />
            </Card>
          </Box>
          <BottomInset />
        </Body>
      </Screen>
    );
  }

  const books = applyFilters(hits.books, filters);
  const filterCount =
    filters.genres.length + (filters.lang === 'any' ? 0 : 1) + (filters.rating ? 1 : 0);
  const shownCount = {
    books: books.length,
    authors: hits.authors.length,
    clubs: hits.clubs.length,
    events: hits.events.length,
  };
  const toggleGenre = (id: GenreId) =>
    setFilters({
      ...filters,
      genres: filters.genres.includes(id)
        ? filters.genres.filter((item) => item !== id)
        : [...filters.genres, id],
    });
  const reset = () => setFilters(noFilters);

  return (
    <Screen>
      {searchHeader}
      <TabStrip
        tabs={[
          { value: 'books' as ResultTab, label: t.books, count: shownCount.books },
          { value: 'authors' as ResultTab, label: t.authors, count: shownCount.authors },
          { value: 'clubs' as ResultTab, label: t.clubs, count: shownCount.clubs },
          ...(shownCount.events
            ? [{ value: 'events' as ResultTab, label: t.ev_hitsTab, count: shownCount.events }]
            : []),
        ]}
        value={tab}
        onChange={setTab}
      />
      <HScroll gap={8} style={{ paddingVertical: 10 }}>
        <Chip
          compact
          icon="sliders"
          label={t.filters}
          selected={filterCount > 0}
          onPress={() => open('filters')}
          trailing={filterCount > 0 && <Badge label={String(filterCount)} tone="orange" />}
        />
        {filters.genres.map((id) => (
          <RemovableChip key={id} label={genreLabel(id, i18n)} onRemove={() => toggleGenre(id)} />
        ))}
        {filters.lang !== 'any' && (
          <RemovableChip
            label={i18n.langName(filters.lang)}
            onRemove={() => setFilters({ ...filters, lang: 'any' })}
          />
        )}
        {filters.rating > 0 && (
          <RemovableChip
            label={`${filters.rating}+ ★`}
            onRemove={() => setFilters({ ...filters, rating: 0 })}
          />
        )}
      </HScroll>
      <Body pb={24}>
        {shownCount[tab] === 0 && (
          <EmptyState icon="sliders" body={t.noneMatch}>
            <Button variant="secondary" compact label={t.clearFilters} onPress={reset} />
          </EmptyState>
        )}
        {tab === 'books' && (
          <List>
            {books.map((id) => (
              <BookResultRow
                key={id}
                book={bookView(id, i18n)}
                onStatus={() => {
                  setBookId(id);
                  open('status');
                }}
              />
            ))}
          </List>
        )}
        {tab === 'authors' && (
          <List>
            {hits.authors.map((id) => {
              const author = authorView(id, i18n);
              return (
                <Row
                  key={id}
                  onPress={() => router.push({ pathname: '/author/[id]', params: { id } })}>
                  <Avatar initials={author.initial} color={author.color} size={48} />
                  <Box fill gap={4}>
                    <Text variant="h3" dir={author.dir}>
                      {author.name}
                    </Text>
                    <Text variant="cap" color="n600" dir="auto">
                      {author.altName}
                    </Text>
                    <Text variant="cap" color="n600">
                      {author.meta}
                    </Text>
                  </Box>
                  <ChevronEnd />
                </Row>
              );
            })}
          </List>
        )}
        {tab === 'clubs' && (
          <List>
            {hits.clubs.map((id) => {
              const club = clubView(id, i18n);
              const label = membershipLabel(club.membership, i18n);
              return (
                <ClubRow
                  key={id}
                  club={club}
                  trailing={
                    label ? <Badge label={label} tone={membershipTones[club.membership]} /> : null
                  }
                />
              );
            })}
          </List>
        )}
        {tab === 'events' && (
          <List>
            {hits.events.map((id) => (
              <EventRow key={id} event={events[id]} today={DESIGN_TODAY} />
            ))}
          </List>
        )}
        <Box px={20} pt={16}>
          <Card tone="muted" row gap={12} onPress={addBook}>
            <IconTile icon="plus" tone="orange" />
            <Box fill gap={4}>
              <Text variant="h3">{t.cantFind}</Text>
              <Text variant="cap" color="n600">
                {t.addBookToCatalog}
              </Text>
            </Box>
            <ChevronEnd />
          </Card>
        </Box>
        <BottomInset />
      </Body>

      <Overlay visible={!!overlay} onClose={close}>
        {overlay === 'filters' && (
          <Sheet
            title={t.filters}
            onClose={close}
            gap={20}
            footer={
              <>
                <Button variant="secondary" grow label={t.reset} onPress={reset} />
                <Button
                  grow
                  label={fmt(t.showResults, { n: count(books.length, 'results') })}
                  onPress={close}
                />
              </>
            }>
            <FilterGroup title={t.genre}>
              <ChipGroup>
                {filterGenres.map((id) => (
                  <Chip
                    key={id}
                    compact
                    check
                    label={genreLabel(id, i18n)}
                    selected={filters.genres.includes(id)}
                    onPress={() => toggleGenre(id)}
                  />
                ))}
              </ChipGroup>
            </FilterGroup>
            <FilterGroup title={t.bookLanguage}>
              <Segmented
                options={[
                  { value: 'any', label: t.any },
                  { value: 'ar', label: t.arabic },
                  { value: 'en', label: t.english },
                ]}
                value={filters.lang}
                onChange={(lang) => setFilters({ ...filters, lang })}
              />
            </FilterGroup>
            <FilterGroup title={t.rating}>
              <ChipGroup>
                {[0, 3, 4, 4.5].map((rating) => (
                  <Chip
                    key={rating}
                    compact
                    label={rating ? `${rating}+` : t.any}
                    trailing={rating > 0 && <Star />}
                    selected={filters.rating === rating}
                    onPress={() => setFilters({ ...filters, rating })}
                  />
                ))}
              </ChipGroup>
            </FilterGroup>
          </Sheet>
        )}
        <BookSheets name={overlay} bookId={bookId} open={open} close={close} />
      </Overlay>
    </Screen>
  );
}

const RemovableChip = ({ label, onRemove }: { label: string; onRemove: () => void }) => (
  <Chip
    compact
    selected
    label={label}
    onPress={onRemove}
    trailing={<Icon name="x" size={16} color="white" />}
  />
);

const FilterGroup = ({ title, children }: { title: string; children: ReactNode }) => (
  <Box gap={8}>
    <Text variant="label">{title}</Text>
    {children}
  </Box>
);
