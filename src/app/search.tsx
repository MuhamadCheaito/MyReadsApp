import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { openBook } from '@/components/book-rows';
import { Box } from '@/components/box';
import { Button, IconButton, Tap } from '@/components/button';
import { openClub } from '@/components/club-row';
import { Chip, ChipGroup } from '@/components/controls';
import { BookCover } from '@/components/book-cover';
import { Avatar, Badge, Card, IconTile, InitialTile } from '@/components/display';
import { SearchField } from '@/components/fields';
import { ChevronEnd, Icon } from '@/components/icon';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { List, Row } from '@/components/section';
import { Text } from '@/components/text';
import { useI18n } from '@/i18n';
import { authorView, bookView } from '@/lib/books';
import { clubView } from '@/lib/clubs';
import { goBack } from '@/lib/navigation';
import { normalize, searchAll } from '@/lib/search';

const initialRecents = ['Naguib Mahfouz', 'روايات تاريخية', 'Le Guin'];
const suggestions = ['Kahlil Gibran', 'ثلاثية غرناطة', 'science fiction', 'نادي'];

export default function SearchScreen() {
  const { t } = useI18n();
  const { q } = useLocalSearchParams<{ q?: string }>();
  const [query, setQuery] = useState(q ?? '');
  // Remounts the input when a chip or the clear button sets the text.
  const [inputKey, setInputKey] = useState(0);
  const [recents, setRecents] = useState(initialRecents);
  const fill = (value: string) => {
    setQuery(value);
    setInputKey((key) => key + 1);
  };
  const submit = (value = query) => {
    if (normalize(value)) router.push({ pathname: '/results', params: { q: value } });
  };
  return (
    <Screen>
      <Header style={{ paddingEnd: 12 }} onBack={() => goBack('/discover')}>
        <SearchField
          key={inputKey}
          autoFocus={!q}
          defaultValue={query}
          placeholder={t.searchPh}
          onChangeText={setQuery}
          onSubmitEditing={() => submit()}
          onClear={query ? () => fill('') : undefined}
        />
      </Header>
      <Body>
        {normalize(query) ? (
          <Suggestions query={query} onSubmit={() => submit()} />
        ) : (
          <>
            {recents.length > 0 && (
              <>
                <Box
                  row
                  justify="space-between"
                  pt={8}
                  style={{ paddingStart: 20, paddingEnd: 12 }}>
                  <Text variant="h3" accessibilityRole="header">
                    {t.recent}
                  </Text>
                  <Button
                    variant="tertiary"
                    compact
                    label={t.clearAll}
                    onPress={() => setRecents([])}
                  />
                </Box>
                {recents.map((item) => (
                  <Box key={item} row px={8}>
                    <Tap
                      onPress={() => submit(item)}
                      style={{
                        flex: 1,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 12,
                        minHeight: 48,
                        paddingHorizontal: 12,
                      }}>
                      <Icon name="clock" size={20} color="n500" />
                      <Text
                        variant="t1"
                        dir="auto"
                        lines={1}
                        style={{ flex: 1, textAlign: 'start' }}>
                        {item}
                      </Text>
                    </Tap>
                    <IconButton
                      icon="x"
                      size={20}
                      label={`${t.removeRecent}: ${item}`}
                      onPress={() => setRecents(recents.filter((other) => other !== item))}
                    />
                  </Box>
                ))}
              </>
            )}
            <Box px={20} pt={20} pb={24} gap={12}>
              <Text variant="h3" accessibilityRole="header">
                {t.suggested}
              </Text>
              <ChipGroup>
                {suggestions.map((item) => (
                  <Chip
                    key={item}
                    icon="search"
                    label={item}
                    dir="auto"
                    onPress={() => fill(item)}
                  />
                ))}
              </ChipGroup>
              <Card tone="muted" style={{ marginTop: 12 }}>
                <Text variant="h3">{t.cantFind}</Text>
                <Text color="n600">{t.cantFindSub}</Text>
                <Button
                  variant="secondary"
                  compact
                  icon="plus"
                  label={t.addBookToCatalog}
                  onPress={() => router.push('/add-book')}
                  style={{ alignSelf: 'flex-start' }}
                />
              </Card>
            </Box>
          </>
        )}
        <BottomInset />
      </Body>
    </Screen>
  );
}

/** Books, authors and clubs that match so far, each labelled by type. */
function Suggestions({ query, onSubmit }: { query: string; onSubmit: () => void }) {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const hits = searchAll(query);
  return (
    <List>
      {hits.books.slice(0, 3).map((id) => {
        const book = bookView(id, i18n);
        return (
          <Row key={id} onPress={() => openBook(id)}>
            <BookCover book={book} size="xs" />
            <Box fill gap={4}>
              <Text weight="600" dir={book.dir} lines={1}>
                {book.title}
              </Text>
              <Text variant="cap" color="n600" dir="auto" lines={1}>
                {book.author}
              </Text>
            </Box>
            <Badge label={t.tBook} />
          </Row>
        );
      })}
      {hits.authors.slice(0, 2).map((id) => {
        const author = authorView(id, i18n);
        return (
          <Row key={id} onPress={() => router.push({ pathname: '/author/[id]', params: { id } })}>
            <Avatar initials={author.initial} color={author.color} size={40} />
            <Box fill gap={4}>
              <Text weight="600" dir={author.dir} lines={1}>
                {author.name}
              </Text>
              <Text variant="cap" color="n600" dir="auto" lines={1}>
                {author.altName}
              </Text>
            </Box>
            <Badge label={t.tAuthor} />
          </Row>
        );
      })}
      {hits.clubs.slice(0, 2).map((id) => {
        const club = clubView(id, i18n);
        return (
          <Row key={id} onPress={() => openClub(id)}>
            <InitialTile initial={club.initial} bg={club.bg} fg={club.fg} size={40} />
            <Box fill gap={4}>
              <Text weight="600" dir="auto" lines={1}>
                {club.name}
              </Text>
              <Text variant="cap" color="n600">
                {club.members}
              </Text>
            </Box>
            <Badge label={t.tClub} />
          </Row>
        );
      })}
      <Row onPress={onSubmit}>
        <IconTile icon="search" tone="orange" />
        <Text weight="600" color="i600" lines={1} style={{ flex: 1 }}>
          {fmt(t.seeAllFor, { q: query })}
        </Text>
        <ChevronEnd />
      </Row>
    </List>
  );
}
