import type { BookView } from '@/lib/books';

import { BookCover } from './book-cover';
import { Box } from './box';
import { Tap } from './button';
import { Star } from './icon';
import { Text } from './text';

export function BookTile({
  book,
  showRating,
  onPress,
}: {
  book: BookView;
  showRating?: boolean;
  onPress: () => void;
}) {
  return (
    <Tap
      onPress={onPress}
      accessibilityLabel={`${book.title}, ${book.author}`}
      style={{ width: 96, gap: 6 }}>
      <BookCover book={book} size="m" />
      <Text variant="label" weight="700" dir={book.dir} lines={2}>
        {book.title}
      </Text>
      <Text variant="cap" color="n600" dir={book.dir} lines={1}>
        {book.author}
      </Text>
      {showRating && <RatingLine book={book} />}
    </Tap>
  );
}

export function RatingLine({ book }: { book: BookView }) {
  return (
    <Box row gap={4}>
      <Star />
      <Text variant="cap" weight="500">
        {book.ratingText}
      </Text>
    </Box>
  );
}
