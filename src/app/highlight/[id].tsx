import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BookCard, openBook } from '@/components/book-rows';
import { Box } from '@/components/box';
import { Artwork } from '@/components/brand';
import { Button, IconButton } from '@/components/button';
import { SwitchRow } from '@/components/controls';
import { Badge, Card, IconTile } from '@/components/display';
import { QuoteMark } from '@/components/icon';
import { Dialog, Overlay, Sheet, SheetAction, useOverlay } from '@/components/overlay';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { VisibilityOptions } from '@/components/sheets/visibility-options';
import { Text } from '@/components/text';
import { highlights } from '@/fixtures/highlights';
import { useI18n } from '@/i18n';
import { type BookView, bookView } from '@/lib/books';
import { goBack } from '@/lib/navigation';
import { autoDirection } from '@/lib/text-direction';
import { colors } from '@/theme/tokens';
import type { Highlight } from '@/types';

export default function HighlightScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const { id } = useLocalSearchParams<{ id: string }>();
  const highlight = highlights.find((item) => item.id === id) ?? highlights[0];
  const book = bookView(highlight.bookId, i18n);
  const dir = autoDirection(highlight.quote);
  const isPublic = highlight.visibility === 'pub';
  const { overlay, open, close } = useOverlay<'share' | 'more' | 'visibility' | 'delete'>();
  const toHighlights = { pathname: '/library', params: { view: 'highlights' } } as const;
  const edit = () => {
    close();
    router.push({ pathname: '/highlight/edit', params: { id: highlight.id } });
  };
  return (
    <Screen>
      <Header
        title={t.hlDetailT}
        onBack={() => goBack(toHighlights)}
        right={
          <>
            <IconButton icon="share" label={t.share} onPress={() => open('share')} />
            <IconButton icon="more" label={t.more} onPress={() => open('more')} />
          </>
        }
      />
      <Body px={20} pt={8} pb={24} gap={16}>
        <Card tone="soft" gap={12} style={{ padding: 20 }}>
          <QuoteMark mirrored={dir === 'rtl'} />
          <Text variant="quoteLarge" dir={dir}>
            {highlight.quote}
          </Text>
          <Text variant="cap" color="n600" dir="auto">
            {highlight.location}
          </Text>
        </Card>
        <BookCard book={book} onPress={() => openBook(book.id)} />
        {!!highlight.note && (
          <Box gap={8}>
            <Box row justify="space-between">
              <Text variant="h3" accessibilityRole="header">
                {t.yourNote}
              </Text>
              <Badge icon="lock" label={highlight.noteShared ? t.public : t.onlyYou} />
            </Box>
            <Text dir="auto">{highlight.note}</Text>
          </Box>
        )}
        <Card
          row
          gap={12}
          onPress={() => open('visibility')}
          style={{ paddingVertical: 12, paddingHorizontal: 14 }}>
          <IconTile icon={isPublic ? 'globe' : 'lock'} tone="indigo" />
          <Box fill>
            <Text variant="cap" color="n600">
              {t.visibility}
            </Text>
            <Text weight="600">{isPublic ? t.public : t.private}</Text>
          </Box>
          <Text weight="600" color="i600">
            {t.change}
          </Text>
        </Card>
        <Box row wrap gap={12}>
          <Button variant="secondary" compact grow icon="edit" label={t.edit} onPress={edit} />
          <Button
            variant="secondary"
            compact
            grow
            icon="share"
            label={t.share}
            onPress={() => open('share')}
          />
          <Button
            variant="danger"
            compact
            grow
            icon="trash"
            label={t.delete}
            onPress={() => open('delete')}
          />
        </Box>
        <BottomInset />
      </Body>
      <Overlay visible={!!overlay} onClose={close}>
        {overlay === 'share' && <ShareSheet highlight={highlight} book={book} onClose={close} />}
        {overlay === 'more' && (
          <Sheet>
            <SheetAction icon="edit" label={t.editHlT} onPress={edit} />
            <SheetAction icon="eye" label={t.visibility} onPress={() => open('visibility')} />
            <SheetAction danger icon="trash" label={t.delete} onPress={() => open('delete')} />
          </Sheet>
        )}
        {overlay === 'visibility' && <VisibilitySheet highlight={highlight} onClose={close} />}
        {overlay === 'delete' && (
          <Dialog
            title={t.delHlT}
            body={t.delHlB}
            confirmLabel={t.delete}
            onCancel={close}
            onConfirm={() => {
              close();
              router.dismissTo(toHighlights);
            }}
          />
        )}
      </Overlay>
    </Screen>
  );
}

function VisibilitySheet({ highlight, onClose }: { highlight: Highlight; onClose: () => void }) {
  const { t } = useI18n();
  const [visibility, setVisibility] = useState(highlight.visibility);
  const [shareNote, setShareNote] = useState(highlight.noteShared);
  return (
    <Sheet
      title={t.whoCanSee}
      onClose={onClose}
      gap={8}
      footer={<Button grow label={t.save} onPress={onClose} />}>
      <VisibilityOptions value={visibility} onChange={setVisibility} />
      {visibility === 'pub' && (
        <SwitchRow
          strong
          title={t.shareNote}
          subtitle={t.shareNoteHelp}
          on={shareNote}
          onPress={() => setShareNote(!shareNote)}
        />
      )}
    </Sheet>
  );
}

function ShareSheet({
  highlight,
  book,
  onClose,
}: {
  highlight: Highlight;
  book: BookView;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [includeNote, setIncludeNote] = useState(false);
  const dir = autoDirection(highlight.quote);
  return (
    <Sheet
      title={t.shareT}
      onClose={onClose}
      gap={12}
      footer={
        <>
          <Button variant="secondary" grow icon="copy" label={t.copyText} onPress={onClose} />
          <Button grow icon="share" label={t.shareImage} onPress={onClose} />
        </>
      }>
      <View style={styles.image}>
        <QuoteMark mirrored={dir === 'rtl'} />
        <Text variant="quoteLarge" dir={dir}>
          {highlight.quote}
        </Text>
        <Box row gap={8}>
          <Box fill>
            <Text weight="600" dir={book.dir}>
              {book.title}
            </Text>
            <Text variant="cap" color="n600" dir={book.dir}>
              {book.author}
            </Text>
          </Box>
          <Artwork name="mark" width={36} label="MyReads" />
        </Box>
        {includeNote && (
          <Text variant="cap" dir="auto" style={styles.note}>
            {highlight.note}
          </Text>
        )}
      </View>
      {!!highlight.note && (
        <SwitchRow
          title={t.includeNote}
          on={includeNote}
          onPress={() => setIncludeNote(!includeNote)}
        />
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  image: {
    gap: 14,
    paddingTop: 24,
    paddingHorizontal: 22,
    paddingBottom: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.o100,
    backgroundColor: colors.o50,
  },
  note: { borderTopWidth: 1, borderTopColor: colors.o200, paddingTop: 10 },
});
