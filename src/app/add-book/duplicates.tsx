import { router } from 'expo-router';

import { openBook, useBookSubtitle } from '@/components/book-rows';
import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { BookCover } from '@/components/book-cover';
import { Card } from '@/components/display';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { List, Row } from '@/components/section';
import { Text } from '@/components/text';
import { useI18n } from '@/i18n';
import { type BookView, bookViews } from '@/lib/books';
import { goBack } from '@/lib/navigation';

/** Two editions that show how the check separates a translation from the original. */
const possibleMatches = ['b6', 'b13'];

export default function DuplicateCheckScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  return (
    <Screen>
      <Header border title={t.addBookTitle} onBack={() => goBack('/add-book')} />
      <Body pb={24}>
        <Box px={20} pt={16} pb={8} gap={8}>
          <Text variant="h2" accessibilityRole="header">
            {t.dupTitle}
          </Text>
          <Text color="n600">{t.dupSub}</Text>
        </Box>
        <List>
          {bookViews(possibleMatches, i18n).map((book) => (
            <MatchRow key={book.id} book={book} />
          ))}
        </List>
        <Box px={20} pt={16}>
          <Card tone="muted">
            <Text variant="h3">{t.noneMatch2}</Text>
            <Button label={t.submitNew} onPress={() => router.push('/add-book/done')} />
          </Card>
        </Box>
        <BottomInset />
      </Body>
    </Screen>
  );
}

function MatchRow({ book }: { book: BookView }) {
  const { t } = useI18n();
  return (
    <Row top>
      <BookCover book={book} />
      <Box fill gap={4}>
        <Text variant="h3" dir={book.dir} lines={2}>
          {book.title}
        </Text>
        <Text color="n600" dir={book.dir}>
          {book.author}
        </Text>
        <Text variant="cap" color="n600">
          {useBookSubtitle(book)}
        </Text>
        <Button
          variant="secondary"
          compact
          icon="check"
          iconSize={16}
          label={t.thisIsIt}
          onPress={() => openBook(book.id)}
          style={{ alignSelf: 'flex-start', marginTop: 4 }}
        />
      </Box>
    </Row>
  );
}
