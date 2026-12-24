import { router } from 'expo-router';
import { useState } from 'react';

import { shelves } from '@/fixtures/library';
import { num, useI18n } from '@/i18n';
import { bookView, statusIcons } from '@/lib/books';
import { goalView } from '@/lib/goal';
import { useToggleSet } from '@/lib/use-toggle-set';
import type { ReadingStatus } from '@/types';

import { BookLine } from '../book-rows';
import { Box } from '../box';
import { Button, Tap } from '../button';
import { CheckRow, OptionCard, Segmented } from '../controls';
import { HeroIcon } from '../display';
import { Field, Input } from '../fields';
import { Icon } from '../icon';
import { Sheet } from '../overlay';
import { Slider } from '../slider';
import { Text } from '../text';
import { ShelfDialog } from './shelf-dialog';

export type BookSheetName = 'status' | 'progress' | 'finish' | 'newShelf';

type BookSheetsProps = {
  name: string | null;
  bookId: string;
  open: (name: BookSheetName) => void;
  close: () => void;
};

/** The library sheets that several screens open for a book. Nothing is saved in this phase. */
export function BookSheets({ name, bookId, open, close }: BookSheetsProps) {
  if (name === 'status') return <StatusSheet bookId={bookId} open={open} close={close} />;
  if (name === 'progress') return <ProgressSheet bookId={bookId} open={open} close={close} />;
  if (name === 'finish') return <FinishSheet bookId={bookId} close={close} />;
  if (name === 'newShelf') return <ShelfDialog onClose={close} />;
  return null;
}

type InnerProps = Omit<BookSheetsProps, 'name'>;

function StatusSheet({ bookId, open, close }: InnerProps) {
  const i18n = useI18n();
  const { t } = i18n;
  const book = bookView(bookId, i18n);
  const [status, setStatus] = useState<ReadingStatus>(book.status ?? 'want');
  const [selected, toggle] = useToggleSet(
    shelves.filter((shelf) => shelf.bookIds.includes(bookId)).map((shelf) => shelf.id),
  );
  const options: { value: ReadingStatus; label: string; hint: string }[] = [
    { value: 'want', label: t.wantToRead, hint: t.stWantD },
    { value: 'cur', label: t.curReading, hint: t.stCurD },
    { value: 'read', label: t.read, hint: t.stReadD },
  ];
  return (
    <Sheet
      title={book.status ? t.updateStatus : t.addToLibrary}
      onClose={close}
      gap={8}
      footer={
        <>
          {book.status && <Button variant="danger" grow label={t.remove} onPress={close} />}
          <Button
            grow
            label={t.done}
            onPress={() => (status === 'read' && book.status !== 'read' ? open('finish') : close())}
          />
        </>
      }>
      <Box pb={4}>
        <BookLine book={book} />
      </Box>
      {options.map((option) => (
        <OptionCard
          key={option.value}
          orange
          icon={statusIcons[option.value]}
          title={option.label}
          subtitle={option.hint}
          selected={status === option.value}
          onPress={() => setStatus(option.value)}
        />
      ))}
      <Text variant="label" style={{ paddingTop: 8 }}>
        {t.yourShelves}
      </Text>
      <Box>
        {shelves.map((shelf) => (
          <CheckRow
            key={shelf.id}
            label={shelf.name}
            count={shelf.bookIds.length}
            checked={selected.includes(shelf.id)}
            onPress={() => toggle(shelf.id)}
          />
        ))}
        <Tap
          onPress={() => open('newShelf')}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 }}>
          <Icon name="plus" size={20} color="i600" />
          <Text weight="500" color="i600">
            {t.newShelf}
          </Text>
        </Tap>
      </Box>
    </Sheet>
  );
}

function ProgressSheet({ bookId, open, close }: InnerProps) {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const book = bookView(bookId, i18n);
  const [mode, setMode] = useState<'pages' | 'percent'>('pages');
  const [page, setPage] = useState(book.entry?.page ?? 0);
  const byPage = mode === 'pages';
  const max = byPage ? book.pages : 100;
  const percent = Math.round((page / book.pages) * 100);
  const value = byPage ? page : percent;
  const setValue = (next: number) => setPage(byPage ? next : Math.round((next / 100) * book.pages));
  const invalid = page > book.pages;
  return (
    <Sheet
      title={t.updateProgress}
      onClose={close}
      gap={12}
      footer={
        <>
          <Button
            variant="secondary"
            grow
            icon="checkCircle"
            label={t.markFinished}
            onPress={() => open('finish')}
          />
          <Button
            grow
            label={t.saveProgress}
            onPress={() => (page >= book.pages ? open('finish') : close())}
            disabled={invalid}
          />
        </>
      }>
      <BookLine book={book} />
      <Segmented
        options={[
          { value: 'pages', label: t.pages },
          { value: 'percent', label: t.percent },
        ]}
        value={mode}
        onChange={setMode}
      />
      <Field
        label={byPage ? t.currentPage : t.percentRead}
        error={invalid && (byPage ? fmt(t.eProg, { n: book.pages }) : t.ePct)}>
        <Input
          key={`${mode}-${value}`}
          ltr
          size={22}
          weight="800"
          keyboardType="number-pad"
          invalid={invalid}
          defaultValue={String(value)}
          onEndEditing={({ nativeEvent }) => setValue(Number(nativeEvent.text) || 0)}
          suffix={byPage ? fmt(t.ofN, { n: num(book.pages) }) : '%'}
        />
      </Field>
      <Slider label={t.yourProgress} value={value} max={max} onChange={setValue} />
      <Text weight="600">
        {fmt(t.pageLine, {
          p: num(Math.min(page, book.pages)),
          n: num(book.pages),
          pct: Math.min(percent, 100),
        })}
      </Text>
      <Box row gap={8}>
        <Icon name="calendar" size={20} color="n600" />
        <Text color="n600" style={{ flex: 1 }}>
          {t.started}
        </Text>
        <Text weight="600">{book.startedDate}</Text>
      </Box>
    </Sheet>
  );
}

function FinishSheet({ bookId, close }: { bookId: string; close: () => void }) {
  const i18n = useI18n();
  const { t } = i18n;
  const book = bookView(bookId, i18n);
  const dates = [
    { label: t.started, value: book.startedDate },
    { label: t.finished, value: book.finishedDate },
  ];
  return (
    <Sheet
      gap={12}
      center
      footerStack
      footer={
        <>
          <Button
            icon="star"
            label={t.rateReview}
            onPress={() => {
              close();
              router.push({ pathname: '/review/write', params: { book: bookId } });
            }}
          />
          <Button variant="tertiary" compact label={t.notNow} onPress={close} />
        </>
      }>
      <HeroIcon icon="checkCircle" tone="green" />
      <Text color="n600">{t.youFinished}</Text>
      <Text variant="h2" center dir={book.dir}>
        {book.title}
      </Text>
      <Text color="n600" center>
        {goalView(i18n).finishLine}
      </Text>
      <Box row gap={8} style={{ alignSelf: 'stretch' }}>
        {dates.map((item) => (
          <Field key={item.label} label={item.label} style={{ flex: 1 }}>
            <Tap
              accessibilityLabel={`${item.label}, ${item.value}`}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                minHeight: 50,
                paddingHorizontal: 12,
                borderWidth: 1.5,
                borderColor: '#D4D2E1',
                borderRadius: 14,
              }}>
              <Icon name="calendar" size={20} color="n500" />
              <Text weight="500">{item.value}</Text>
            </Tap>
          </Field>
        ))}
      </Box>
    </Sheet>
  );
}
