import { type Href, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { books } from '@/fixtures/books';
import { library } from '@/fixtures/library';
import { reviews } from '@/fixtures/reviews';
import { me } from '@/fixtures/people';
import { useI18n } from '@/i18n';
import { bookViews, libraryIds } from '@/lib/books';
import type { IconName } from '@/theme/icon-paths';
import { colors } from '@/theme/tokens';

import { Box } from '../box';
import { Tap } from '../button';
import { BookCover } from '../book-cover';
import { Badge, IconTile, Progress, type Tone } from '../display';
import { ChevronEnd } from '../icon';
import { Sheet } from '../overlay';
import { Text } from '../text';

/** Finished most recently and not reviewed yet. */
const bookToReview = libraryIds('read')
  .filter((id) => !reviews.some((review) => review.userId === me.id && review.bookId === id))
  .sort((a, b) => (library[b].finished ?? '').localeCompare(library[a].finished ?? ''))[0];

type QuickAddSheetProps = { onClose: () => void; onUpdateProgress: (bookId: string) => void };

export function QuickAddSheet({ onClose, onUpdateProgress }: QuickAddSheetProps) {
  const i18n = useI18n();
  const { t } = i18n;
  const reading = bookViews(libraryIds('cur'), i18n);
  const go = (href: Href) => {
    onClose();
    router.push(href);
  };
  const items: { icon: IconName; tone: Tone; title: string; sub: string; href: Href }[] = [
    { icon: 'search', tone: 'orange', title: t.qaAddBook, sub: t.qaAddBookSub, href: '/search' },
    {
      icon: 'quote',
      tone: 'indigo',
      title: t.qaHl,
      sub: t.qaHlSub,
      href: { pathname: '/highlight/edit', params: { book: reading[0].id } },
    },
    {
      icon: 'star',
      tone: 'neutral',
      title: t.qaReview,
      sub: books[bookToReview].title,
      href: { pathname: '/review/write', params: { book: bookToReview } },
    },
  ];
  return (
    <Sheet title={t.qaTitle} onClose={onClose} gap={16}>
      <Box gap={8}>
        <Text variant="cap" weight="600" color="n600">
          {t.qaProgress}
        </Text>
        {reading.map((book) => (
          <Tap key={book.id} onPress={() => onUpdateProgress(book.id)} style={styles.book}>
            <BookCover book={book} size="xs" />
            <Box fill gap={6}>
              <Text weight="600" dir={book.dir} lines={1}>
                {book.title}
              </Text>
              <Box row gap={8}>
                <Progress percent={book.percent} style={{ flex: 1 }} />
                <Text variant="cap" weight="600">{`${book.percent}%`}</Text>
              </Box>
            </Box>
            <Badge label={t.qaUpdate} tone="orange" />
          </Tap>
        ))}
      </Box>
      <View style={{ gap: 10 }}>
        {items.map((item) => (
          <Tap key={item.title} onPress={() => go(item.href)} style={styles.item}>
            <IconTile icon={item.icon} tone={item.tone} size={48} iconSize={24} />
            <Box fill gap={4}>
              <Text variant="h3">{item.title}</Text>
              <Text variant="cap" color="n600" dir="auto" style={{ textAlign: 'start' }}>
                {item.sub}
              </Text>
            </Box>
            <ChevronEnd />
          </Tap>
        ))}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  book: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.n200,
    borderRadius: 16,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 68,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: colors.n50,
  },
});
