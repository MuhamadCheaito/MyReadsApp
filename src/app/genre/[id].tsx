import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { BookResultRow } from '@/components/book-rows';
import { Box } from '@/components/box';
import { Segmented } from '@/components/controls';
import { Overlay, useOverlay } from '@/components/overlay';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { List } from '@/components/section';
import { BookSheets, type BookSheetName } from '@/components/sheets/book-sheets';
import { useI18n } from '@/i18n';
import { booksInGenre, bookViews, genreLabel } from '@/lib/books';
import { goBack } from '@/lib/navigation';
import type { GenreId } from '@/types';

export default function GenreScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const { id } = useLocalSearchParams<{ id: GenreId }>();
  const [language, setLanguage] = useState<'any' | 'ar' | 'en'>('any');
  const { overlay, open, close } = useOverlay<BookSheetName>();
  const [bookId, setBookId] = useState('b1');
  return (
    <Screen>
      <Header title={genreLabel(id, i18n)} onBack={() => goBack('/discover')} />
      <Box px={20} pb={8}>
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
      <Body>
        <List>
          {bookViews(booksInGenre(id, language), i18n).map((book) => (
            <BookResultRow
              key={book.id}
              book={book}
              onStatus={() => {
                setBookId(book.id);
                open('status');
              }}
            />
          ))}
        </List>
        <BottomInset min={16} />
      </Body>
      <Overlay visible={!!overlay} onClose={close}>
        <BookSheets name={overlay} bookId={bookId} open={open} close={close} />
      </Overlay>
    </Screen>
  );
}
