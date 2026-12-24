import { router } from 'expo-router';
import { useState } from 'react';

import { openBook } from '@/components/book-rows';
import { Box } from '@/components/box';
import { Artwork } from '@/components/brand';
import { Button, IconButton, Tap } from '@/components/button';
import { Chip, RadioRow, Segmented, TabStrip } from '@/components/controls';
import { BookCover } from '@/components/book-cover';
import { EmptyState, Progress, Skeleton } from '@/components/display';
import { HighlightCard, openHighlight } from '@/components/highlight-card';
import { Icon, Stars } from '@/components/icon';
import { Overlay, Sheet, useOverlay } from '@/components/overlay';
import { ProfileButton } from '@/components/profile-button';
import { ReadingStatsPanel } from '@/components/reading-stats-panel';
import { Body, Header, Screen } from '@/components/screen';
import { List, Row } from '@/components/section';
import { BookSheets, type BookSheetName } from '@/components/sheets/book-sheets';
import { GoalSheet } from '@/components/sheets/goal-sheet';
import { Text } from '@/components/text';
import { useRouteToast } from '@/components/toast';
import { books } from '@/fixtures/books';
import { highlights } from '@/fixtures/highlights';
import { library, shelves } from '@/fixtures/library';
import { useI18n } from '@/i18n';
import { type BookView, bookViews, libraryIds } from '@/lib/books';
import { useRouteState, useVariant } from '@/lib/navigation';
import { directionOf } from '@/lib/text-direction';
import type { ReadingStatus } from '@/types';

type LibraryPart = 'books' | 'highlights' | 'stats';
type SheetName = BookSheetName | 'sort' | 'highlightFilter' | 'goalEdit';
type SortKey = 'sRecent' | 'sTitle' | 'sAuthor' | 'sAdded' | 'sRating';
type LanguageFilter = 'any' | 'ar' | 'en';

const statuses: ReadingStatus[] = ['cur', 'want', 'read'];
const isStatus = (value: string): value is ReadingStatus => (statuses as string[]).includes(value);

export default function LibraryScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const [view, setView] = useRouteState<LibraryPart>('view', 'books');
  const [shelf, setShelf] = useRouteState<string>('shelf', 'cur');
  const [bookFilter, setBookFilter] = useRouteState<string>('book', '');
  const { overlay, open, close } = useOverlay<SheetName>();
  const [sheetBook, setSheetBook] = useState('b1');
  const [sort, setSort] = useState<SortKey>('sRecent');
  const [language, setLanguage] = useState<LanguageFilter>('any');
  useRouteToast({ v: t.private }, { label: t.view, onPress: () => openHighlight('h1') });

  const openFor = (name: BookSheetName, bookId: string) => {
    setSheetBook(bookId);
    open(name);
  };

  return (
    <Screen>
      <Header style={{ paddingStart: 20 }} right={<ProfileButton />}>
        <Text variant="h1" accessibilityRole="header" style={{ flex: 1 }}>
          {t.myLibrary}
        </Text>
      </Header>
      <Box px={20} pb={8}>
        <Segmented
          options={[
            { value: 'books', label: t.libBooks },
            { value: 'highlights', label: t.libHighlights },
            { value: 'stats', label: t.libStats },
          ]}
          value={view}
          onChange={setView}
        />
      </Box>

      {view === 'books' && (
        <BooksPanel
          shelf={shelf}
          onShelf={setShelf}
          sort={sort}
          language={language}
          onSort={() => open('sort')}
          onSheet={openFor}
        />
      )}
      {view === 'highlights' && (
        <HighlightsPanel
          bookId={bookFilter}
          onClear={() => setBookFilter('')}
          onFilter={() => open('highlightFilter')}
        />
      )}
      {view === 'stats' && <ReadingStatsPanel onEditGoal={() => open('goalEdit')} />}

      <Overlay visible={!!overlay && (overlay as string) !== 'quickAdd'} onClose={close}>
        {overlay === 'sort' && (
          <Sheet
            title={t.sortBy}
            onClose={close}
            gap={16}
            footer={<Button grow label={t.apply} onPress={close} />}>
            <Box>
              {(['sRecent', 'sTitle', 'sAuthor', 'sAdded', 'sRating'] as const).map((key) => (
                <RadioRow
                  key={key}
                  label={t[key]}
                  selected={sort === key}
                  onPress={() => setSort(key)}
                />
              ))}
            </Box>
            <Box gap={8}>
              <Text variant="label">{t.bookLanguage}</Text>
              <Segmented
                options={[
                  { value: 'any', label: t.any },
                  { value: 'ar', label: t.arabic },
                  { value: 'en', label: t.english },
                ]}
                value={language}
                onChange={setLanguage}
              />
            </Box>
          </Sheet>
        )}
        {overlay === 'highlightFilter' && (
          <Sheet title={t.filterByBook} onClose={close}>
            {['', ...new Set(highlights.map((item) => item.bookId))].map((id) => (
              <RadioRow
                key={id}
                label={id ? books[id].title : t.allBooks}
                sublabel={i18n.count(
                  id ? highlights.filter((item) => item.bookId === id).length : highlights.length,
                  'highlights',
                )}
                dir={id ? directionOf(books[id].lang) : undefined}
                selected={bookFilter === id}
                onPress={() => {
                  setBookFilter(id);
                  close();
                }}
              />
            ))}
          </Sheet>
        )}
        {overlay === 'goalEdit' && <GoalSheet onClose={close} />}
        <BookSheets name={overlay} bookId={sheetBook} open={open} close={close} />
      </Overlay>
    </Screen>
  );
}

type BooksPanelProps = {
  shelf: string;
  onShelf: (value: string) => void;
  sort: SortKey;
  language: LanguageFilter;
  onSort: () => void;
  onSheet: (name: BookSheetName, bookId: string) => void;
};

function BooksPanel({ shelf, onShelf, sort, language, onSort, onSheet }: BooksPanelProps) {
  const i18n = useI18n();
  const { t, count, lang } = i18n;
  const variant = useVariant();

  if (variant === 'empty') {
    return (
      <Body>
        <EmptyState
          pt={16}
          art={<Artwork name="discover" width={220} />}
          title={t.emptyLibT}
          body={t.emptyLibB}>
          <Button
            icon="compass"
            label={t.discoverBooks}
            onPress={() => router.navigate('/discover')}
            style={{ alignSelf: 'stretch' }}
          />
          <Button
            variant="secondary"
            icon="search"
            label={t.searchBook}
            onPress={() => router.push('/search')}
            style={{ alignSelf: 'stretch' }}
          />
        </EmptyState>
      </Body>
    );
  }
  if (variant === 'loading') return <LibrarySkeleton />;

  const inLibrary = (ids: string[]) => ids.filter((id) => library[id]);
  const ids = isStatus(shelf)
    ? libraryIds(shelf)
    : inLibrary(shelves.find((item) => item.id === shelf)?.bookIds ?? []);
  const recent = ({ entry }: BookView) => entry?.finished ?? entry?.started ?? entry?.added ?? '';
  const compare: Record<SortKey, (a: BookView, b: BookView) => number> = {
    sRecent: (a, b) => recent(b).localeCompare(recent(a)),
    sTitle: (a, b) => a.title.localeCompare(b.title, lang),
    sAuthor: (a, b) => a.author.localeCompare(b.author, lang),
    sAdded: (a, b) => (b.entry?.added ?? '').localeCompare(a.entry?.added ?? ''),
    sRating: (a, b) => (b.entry?.myRating ?? 0) - (a.entry?.myRating ?? 0),
  };
  const rows = bookViews(ids, i18n)
    .filter((book) => language === 'any' || book.lang === language)
    .sort(compare[sort]);
  const labels: Record<ReadingStatus, string> = {
    cur: t.curReading,
    want: t.wantToRead,
    read: t.read,
  };

  return (
    <>
      <TabStrip
        tabs={[
          ...statuses.map((status) => ({
            value: status as string,
            label: labels[status],
            count: libraryIds(status).length,
          })),
          ...shelves.map((item) => ({
            value: item.id,
            label: item.name,
            count: inLibrary(item.bookIds).length,
          })),
        ]}
        value={shelf}
        onChange={onShelf}
        trailing={
          <Button
            variant="tertiary"
            compact
            icon="shelf"
            iconSize={16}
            label={t.manage}
            onPress={() => router.push('/shelves')}
          />
        }
      />
      <Body pb={16}>
        <Box row justify="space-between" pt={8} pb={4} style={{ paddingStart: 20, paddingEnd: 8 }}>
          <Text color="n600">{count(rows.length, 'books')}</Text>
          <Button
            variant="neutral"
            compact
            icon="sort"
            iconSize={16}
            label={t[sort]}
            accessibilityLabel={`${t.sortBy}: ${t[sort]}`}
            onPress={onSort}
          />
        </Box>
        {rows.length === 0 && (
          <EmptyState icon="bookmark" title={t.emptyShelfT} body={t.emptyShelfB}>
            <Button
              variant="secondary"
              compact
              label={t.discoverBooks}
              onPress={() => router.navigate('/discover')}
            />
          </EmptyState>
        )}
        <List>
          {rows.map((book) => (
            <LibraryRow key={book.id} book={book} onSheet={onSheet} />
          ))}
        </List>
      </Body>
    </>
  );
}

function LibraryRow({ book, onSheet }: { book: BookView; onSheet: BooksPanelProps['onSheet'] }) {
  const { t, fmt, date } = useI18n();
  return (
    <Row top>
      <Tap onPress={() => openBook(book.id)} accessibilityLabel={book.title}>
        <BookCover book={book} />
      </Tap>
      <Box fill gap={4}>
        <Tap onPress={() => openBook(book.id)}>
          <Text variant="h3" dir={book.dir} lines={2}>
            {book.title}
          </Text>
        </Tap>
        <Text color="n600" dir={book.dir} lines={1}>
          {book.author}
        </Text>
        {book.status === 'cur' && (
          <>
            <Box row gap={8} mt={2}>
              <Progress percent={book.percent} style={{ flex: 1 }} />
              <Text variant="cap" weight="600">{`${book.percent}%`}</Text>
            </Box>
            <Button
              variant="secondary"
              compact
              label={t.updateProgress}
              onPress={() => onSheet('progress', book.id)}
              style={{ alignSelf: 'flex-start', marginTop: 2 }}
            />
          </>
        )}
        {book.status === 'read' && (
          <Box row wrap gap={8}>
            <Stars
              value={book.entry?.myRating ?? 0}
              label={fmt(t.rateAria, { r: book.entry?.myRating ?? 0 })}
            />
            <Text variant="cap" color="n600">
              {fmt(t.finL, { d: book.finishedDate })}
            </Text>
          </Box>
        )}
        {book.status === 'want' && (
          <Text variant="cap" color="n600">
            {fmt(t.addedL, { d: date(book.entry?.added ?? '') })}
          </Text>
        )}
      </Box>
      <IconButton
        icon="more"
        size={20}
        label={`${t.more} — ${book.title}`}
        onPress={() => onSheet('status', book.id)}
      />
    </Row>
  );
}

function HighlightsPanel({
  bookId,
  onClear,
  onFilter,
}: {
  bookId: string;
  onClear: () => void;
  onFilter: () => void;
}) {
  const { t } = useI18n();
  const empty = useVariant() === 'empty';
  const shown = empty ? [] : highlights.filter((item) => !bookId || item.bookId === bookId);
  return (
    <>
      <Box row gap={8} px={20} pt={4} pb={8}>
        <Chip
          icon="book"
          selected={!!bookId}
          label={bookId ? books[bookId].title : t.allBooks}
          dir="auto"
          onPress={onFilter}
          trailing={<Icon name="chevD" size={16} color={bookId ? 'white' : 'n700'} />}
          style={{ flexShrink: 1 }}
        />
        {!!bookId && <IconButton icon="x" size={20} label={t.clear} onPress={onClear} />}
        <Box fill />
        <Button
          variant="secondary"
          compact
          icon="plus"
          iconSize={16}
          label={t.add}
          onPress={() =>
            router.push({ pathname: '/highlight/edit', params: { book: bookId || 'b1' } })
          }
        />
      </Box>
      {shown.length === 0 ? (
        <Body>
          <EmptyState icon="quote" title={t.hlEmptyT} body={t.hlEmptyB}>
            <Button label={t.findBook} onPress={() => router.navigate('/discover')} />
          </EmptyState>
        </Body>
      ) : (
        <Body px={20} pt={4} pb={20} gap={12}>
          {shown.map((item) => (
            <HighlightCard
              key={item.id}
              detailed
              highlight={item}
              onPress={() => openHighlight(item.id)}
            />
          ))}
        </Body>
      )}
    </>
  );
}

function LibrarySkeleton() {
  return (
    <Body px={20} pt={16} gap={16}>
      <Skeleton height={36} borderRadius={999} />
      {[0, 1].map((key) => (
        <Box key={key} row gap={12}>
          <Skeleton width={52} height={78} />
          <Box fill gap={8}>
            <Skeleton height={16} width="80%" />
            <Skeleton height={12} width="50%" />
            <Skeleton height={6} />
          </Box>
        </Box>
      ))}
    </Body>
  );
}
