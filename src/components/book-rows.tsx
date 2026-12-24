import { router } from 'expo-router';
import type { ReactNode } from 'react';

import { useI18n } from '@/i18n';
import type { BookView } from '@/lib/books';

import { Box } from './box';
import { Button, Tap } from './button';
import { BookCover } from './book-cover';
import { RatingLine } from './book-tile';
import { Badge, Card, type CardTone } from './display';
import { ChevronEnd } from './icon';
import { Row } from './section';
import { Text } from './text';

export const openBook = (id: string) => router.push({ pathname: '/book/[id]', params: { id } });

/** Tiny cover with title and author, used wherever a screen refers to one book. */
export function BookLine({
  book,
  strong,
  sub,
}: {
  book: BookView;
  strong?: boolean;
  sub?: ReactNode;
}) {
  return (
    <Box row gap={12} style={{ flexShrink: 1, flexGrow: 1 }}>
      <BookCover book={book} size="xs" />
      <Box fill>
        <Text variant={strong ? 'h3' : 't2'} weight="600" dir={book.dir} lines={1}>
          {book.title}
        </Text>
        {sub ?? (
          <Text variant="cap" color="n600" dir={book.dir} lines={1}>
            {book.author}
          </Text>
        )}
      </Box>
    </Box>
  );
}

/** Book reference as a card that opens the book, or a picker when `action` is set. */
export function BookCard({
  book,
  onPress,
  action,
  sub,
  tone = 'muted',
}: {
  book: BookView;
  onPress: () => void;
  action?: string;
  sub?: ReactNode;
  tone?: CardTone;
}) {
  return (
    <Card tone={tone} row gap={12} onPress={onPress} style={{ padding: 10 }}>
      <BookLine book={book} sub={sub} />
      {action ? (
        <Text weight="600" color="i600">
          {action}
        </Text>
      ) : (
        <ChevronEnd />
      )}
    </Card>
  );
}

/** Search and genre result with rating, language and a library status button. */
export function BookResultRow({ book, onStatus }: { book: BookView; onStatus: () => void }) {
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
        <Box row gap={8}>
          <RatingLine book={book} />
          <Badge label={book.langLabel} />
        </Box>
        <Button
          variant="neutral"
          compact
          icon={book.statusIcon}
          iconSize={16}
          label={book.statusLabel}
          onPress={onStatus}
          style={{ alignSelf: 'flex-start', marginTop: 4 }}
        />
      </Box>
    </Row>
  );
}

export function useBookSubtitle(book: BookView) {
  const { t, fmt } = useI18n();
  const edition = fmt(t.editionL, { l: book.langLabel, y: book.yearLabel });
  return [edition, book.translatedLabel].filter(Boolean).join(' · ');
}
