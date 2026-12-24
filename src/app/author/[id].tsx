import { useLocalSearchParams } from 'expo-router';

import { openBook } from '@/components/book-rows';
import { Box } from '@/components/box';
import { BookCover } from '@/components/book-cover';
import { RatingLine } from '@/components/book-tile';
import { Avatar, Badge, Stat } from '@/components/display';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { List, Row, Section } from '@/components/section';
import { Text } from '@/components/text';
import { useI18n } from '@/i18n';
import { authorView, bookViews } from '@/lib/books';
import { goBack } from '@/lib/navigation';

export default function AuthorScreen() {
  const i18n = useI18n();
  const { t, loc } = i18n;
  const { id } = useLocalSearchParams<{ id: string }>();
  const author = authorView(id, i18n);
  return (
    <Screen>
      <Header onBack={() => goBack('/discover')} />
      <Body pb={24}>
        <Box align="center" gap={8} px={20}>
          <Avatar initials={author.initial} color={author.color} size={80} />
          <Text variant="h2" center accessibilityRole="header">
            {author.name}
          </Text>
          <Text color="n600" center>
            {author.altName}
          </Text>
          <Text variant="cap" color="n600" center>{`${author.years} · ${loc(author.from)}`}</Text>
          <Badge label={author.roleLabel} tone="indigo" />
        </Box>
        <Box row gap={4} px={20} pt={16}>
          <Stat label={t.books} value={String(author.bookIds.length)} />
          <Stat label={t.avgRating} value={author.averageRating} />
        </Box>
        <Text style={{ paddingHorizontal: 20, paddingTop: 8 }}>{loc(author.bio)}</Text>
        <Section title={t.books}>
          <List>
            {bookViews(author.bookIds, i18n).map((book) => (
              <Row key={book.id} top onPress={() => openBook(book.id)}>
                <BookCover book={book} />
                <Box fill gap={4}>
                  <Text variant="h3" dir={book.dir}>
                    {book.title}
                  </Text>
                  <Text variant="cap" color="n600">{`${book.yearLabel} · ${book.langLabel}`}</Text>
                  <RatingLine book={book} />
                </Box>
              </Row>
            ))}
          </List>
        </Section>
        <BottomInset />
      </Body>
    </Screen>
  );
}
