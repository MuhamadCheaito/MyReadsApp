import { useState } from 'react';

import { bookOrder } from '@/fixtures/books';
import { useI18n } from '@/i18n';
import { bookViews } from '@/lib/books';
import { bookMatches } from '@/lib/search';

import { Box } from '../box';
import { RadioRow } from '../controls';
import { BookCover } from '../book-cover';
import { SearchField } from '../fields';
import { Sheet } from '../overlay';

export function PickBookSheet({
  selectedId,
  onPick,
  onClose,
}: {
  selectedId: string;
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  const i18n = useI18n();
  const { t } = i18n;
  const [query, setQuery] = useState('');
  const matches = bookViews(
    bookOrder.filter((id) => bookMatches(id, query)),
    i18n,
  );
  return (
    <Sheet
      title={t.pickBookT}
      onClose={onClose}
      tall
      top={
        <Box row px={20} pb={8}>
          <SearchField placeholder={t.searchLib} onChangeText={setQuery} />
        </Box>
      }>
      {matches.map((book) => (
        <RadioRow
          key={book.id}
          label={book.title}
          sublabel={book.author}
          dir={book.dir}
          leading={<BookCover book={book} size="xs" width={32} />}
          selected={book.id === selectedId}
          onPress={() => {
            onPick(book.id);
            onClose();
          }}
        />
      ))}
    </Sheet>
  );
}
