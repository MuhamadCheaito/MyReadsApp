import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Box } from '@/components/box';
import { Button, IconButton, SplitButton, Tap } from '@/components/button';
import { ClubRow } from '@/components/club-row';
import { Chip, ChipGroup } from '@/components/controls';
import { BookCover } from '@/components/book-cover';
import { Badge, IconTile, InitialTile, KeyValues, Progress } from '@/components/display';
import { HelpText } from '@/components/fields';
import { ChevronEnd, Icon, Stars } from '@/components/icon';
import { Overlay, Sheet, SheetAction, useOverlay } from '@/components/overlay';
import { OwnReviewCard, ReviewCard } from '@/components/review-card';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { List, Row, Section } from '@/components/section';
import { BookSheets, type BookSheetName } from '@/components/sheets/book-sheets';
import { ReportSheet } from '@/components/sheets/report-sheet';
import { Text } from '@/components/text';
import { useRouteToast } from '@/components/toast';
import { clubOrder, clubs } from '@/fixtures/clubs';
import { highlights } from '@/fixtures/highlights';
import { me } from '@/fixtures/people';
import { reviews } from '@/fixtures/reviews';
import { listings } from '@/fixtures/shops';
import { money, useI18n } from '@/i18n';
import { type BookView, bookView, genreLabel } from '@/lib/books';
import { clubView } from '@/lib/clubs';
import { goBack } from '@/lib/navigation';
import { listingView, offersFor } from '@/lib/shop';
import { colors, radius } from '@/theme/tokens';

type SheetName = BookSheetName | 'more' | 'report';

/** Share of readers per star rating, from five stars to one. The design uses one split for every book. */
const ratingSplit = [48, 31, 14, 5, 2];

export default function BookScreen() {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const { id } = useLocalSearchParams<{ id: string }>();
  const book = bookView(id, i18n);
  const { overlay, open, close } = useOverlay<SheetName>();
  useRouteToast({ s: t.curReading }, { label: t.updateProgress, onPress: () => open('progress') });

  const bookReviews = reviews.filter((review) => review.bookId === book.id);
  const myReview = bookReviews.find((review) => review.userId === me.id);
  const readingClubs = clubOrder.filter((clubId) => clubs[clubId].bookId === book.id);

  const statusLine =
    book.status === 'cur'
      ? `${t.curReading} · ${book.percent}%`
      : book.status === 'read'
        ? fmt(t.finL, { d: book.finishedDate })
        : book.statusLabel;

  return (
    <Screen topColor={colors.i50}>
      <Header
        onBack={() => goBack('/discover')}
        style={{ backgroundColor: colors.i50 }}
        right={
          <>
            <IconButton icon="share" label={t.share} />
            <IconButton icon="more" label={t.more} onPress={() => open('more')} />
          </>
        }
      />
      <Body pb={24}>
        <View style={styles.hero}>
          <BookCover book={book} size="l" />
          <Box align="center" gap={4}>
            <Text variant="h2" center accessibilityRole="header">
              {book.title}
            </Text>
            <Tap
              onPress={() =>
                router.push({ pathname: '/author/[id]', params: { id: book.authorId } })
              }
              style={{ minHeight: 32, justifyContent: 'center' }}>
              <Text variant="t1" weight="500" color="i600" center>
                {book.author}
              </Text>
            </Tap>
          </Box>
          <Box row wrap gap={8} justify="center">
            <Stars value={book.rating} label={fmt(t.rateAria, { r: book.ratingText })} />
            <Text weight="600">{book.ratingText}</Text>
            <Text color="n600">{book.countsLine}</Text>
          </Box>
          {book.status && (
            <View style={styles.statusPill}>
              <Icon name={book.statusIcon} size={16} color="i700" />
              <Text variant="label" color="i700">
                {statusLine}
              </Text>
            </View>
          )}
        </View>

        <YourActivity book={book} myStars={myReview?.stars} onStatus={() => open('status')} />

        <Section title={t.aboutBook}>
          <Box px={20} gap={12}>
            <Text dir={book.dir} lines={3}>
              {book.description}
            </Text>
            <ChipGroup>
              {book.genres.map((genre) => (
                <Chip
                  key={genre}
                  compact
                  label={genreLabel(genre, i18n)}
                  onPress={() => router.push({ pathname: '/genre/[id]', params: { id: genre } })}
                />
              ))}
            </ChipGroup>
          </Box>
        </Section>

        <Section title={t.details}>
          <Box px={20}>
            <KeyValues
              rows={[
                [t.language, [book.langLabel, book.translatedLabel].filter(Boolean).join(' · ')],
                [t.edition, fmt(t.paperback, { n: i18n.count(book.pages, 'pages') })],
                [t.firstPublished, book.yearLabel],
                ...(book.isbn ? [[t.isbn, book.isbn] as [string, string]] : []),
              ]}
            />
          </Box>
        </Section>

        <Section title={t.communityReviews}>
          <Box row gap={16} px={20}>
            <Box align="center" style={{ minWidth: 76 }}>
              <Text weight="800" center style={{ fontSize: 32, lineHeight: 38 }}>
                {book.ratingText}
              </Text>
              <Stars value={book.rating} />
            </Box>
            <Box fill gap={4}>
              {ratingSplit.map((share, index) => (
                <Box
                  key={index}
                  row
                  gap={8}
                  accessible
                  accessibilityLabel={`${index === 4 ? t.star1 : fmt(t.starN, { n: 5 - index })}: ${share}%`}>
                  <Text variant="cap" style={{ width: 10 }}>
                    {5 - index}
                  </Text>
                  <Progress percent={share} height={6} color="o700" style={{ flex: 1 }} />
                  <Text variant="cap" color="n600" style={{ width: 30, textAlign: 'end' }}>
                    {`${share}%`}
                  </Text>
                </Box>
              ))}
            </Box>
          </Box>
          <Box gap={12} px={20}>
            {myReview && <OwnReviewCard review={myReview} />}
            {bookReviews
              .filter((review) => review.userId !== me.id)
              .slice(0, 3)
              .map((review) => (
                <ReviewCard key={review.id} review={review} onReport={() => open('report')} />
              ))}
          </Box>
        </Section>

        <Offers bookId={book.id} />

        {readingClubs.length > 0 && (
          <Section title={t.clubsReading}>
            <List>
              {readingClubs.map((clubId) => (
                <ClubRow key={clubId} club={clubView(clubId, i18n)} />
              ))}
            </List>
          </Section>
        )}
      </Body>

      <ActionBar>
        <MainAction book={book} reviewed={!!myReview} open={open} />
      </ActionBar>

      <Overlay visible={!!overlay} onClose={close}>
        {overlay === 'more' && (
          <Sheet>
            <SheetAction icon="shelf" label={t.yourShelves} onPress={() => open('status')} />
            <SheetAction icon="share" label={t.share} onPress={close} />
            <SheetAction icon="flag" label={t.reportProblem} onPress={() => open('report')} />
          </Sheet>
        )}
        {overlay === 'report' && <ReportSheet onClose={close} />}
        <BookSheets name={overlay} bookId={book.id} open={open} close={close} />
      </Overlay>
    </Screen>
  );
}

const writeReview = (bookId: string, edit: boolean) =>
  router.push({
    pathname: '/review/write',
    params: { book: bookId, edit: edit ? '1' : undefined },
  });

/** The one main action, which follows the book's status in the reader's library. */
function MainAction({
  book,
  reviewed,
  open,
}: {
  book: BookView;
  reviewed: boolean;
  open: (name: SheetName) => void;
}) {
  const { t } = useI18n();
  const more = { onMore: () => open('status'), moreLabel: t.chooseStatus };
  switch (book.status) {
    case 'cur':
      return (
        <>
          <Button
            variant="secondary"
            icon="checkCircle"
            label={t.markFinished}
            onPress={() => open('finish')}
          />
          <Button
            label={t.updateProgress}
            onPress={() => open('progress')}
            style={{ flexGrow: 1, flexShrink: 1 }}
          />
        </>
      );
    case 'want':
      return (
        <SplitButton
          {...more}
          icon="bookOpen"
          label={t.startReading}
          onPress={() => open('progress')}
        />
      );
    case 'read':
      return (
        <SplitButton
          {...more}
          icon="star"
          label={reviewed ? t.editReview : t.writeReview}
          onPress={() => writeReview(book.id, reviewed)}
        />
      );
    default:
      return (
        <SplitButton {...more} icon="plus" label={t.wantToRead} onPress={() => open('status')} />
      );
  }
}

function YourActivity({
  book,
  myStars,
  onStatus,
}: {
  book: BookView;
  myStars?: number;
  onStatus: () => void;
}) {
  const { t, fmt, count } = useI18n();
  const saved = highlights.filter((item) => item.bookId === book.id).length;
  const addHighlight = () =>
    router.push({ pathname: '/highlight/edit', params: { book: book.id } });
  return (
    <Section title={t.yourActivity}>
      <Box px={20}>
        <List card>
          {book.status === 'cur' && (
            <Box p={14} gap={8}>
              <Box row justify="space-between">
                <Text weight="600">{t.yourProgress}</Text>
                <Text weight="600">{`${book.percent}%`}</Text>
              </Box>
              <Progress percent={book.percent} height={10} />
              <Box row wrap gap={4} justify="space-between">
                <Text variant="cap" color="n600">
                  {book.progressLine}
                </Text>
                <Text variant="cap" color="n600">
                  {fmt(t.startedOn, { d: book.startedDate })}
                </Text>
              </Box>
            </Box>
          )}
          <Tap
            onPress={() => writeReview(book.id, myStars !== undefined)}
            style={styles.activityRow}>
            <IconTile icon="star" tone="orange" />
            <Box fill gap={4}>
              <Text weight="600">{myStars ? t.yourReviewL : t.rateReview}</Text>
              {myStars ? (
                <Stars value={myStars} />
              ) : (
                <Text variant="cap" color="n600">
                  {t.rateReviewSub}
                </Text>
              )}
            </Box>
            <ChevronEnd />
          </Tap>
          <View style={[styles.activityRow, { paddingEnd: 6 }]}>
            <Tap
              onPress={() =>
                saved
                  ? router.navigate({
                      pathname: '/library',
                      params: { view: 'highlights', book: book.id },
                    })
                  : addHighlight()
              }
              style={{
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                minHeight: 44,
              }}>
              <IconTile icon="quote" tone="indigo" />
              <Box fill gap={4}>
                <Text weight="600">{t.hlRowT}</Text>
                <Text variant="cap" color="n600">
                  {saved ? count(saved, 'highlights') : t.hlRowEmpty}
                </Text>
              </Box>
            </Tap>
            <IconButton icon="plus" label={t.addHighlight} onPress={addHighlight} />
          </View>
          {book.status && (
            <Tap onPress={onStatus} style={styles.activityRow}>
              <IconTile icon="shelf" />
              <Box fill gap={4}>
                <Text weight="600">{t.statusShelves}</Text>
                <Text variant="cap" color="n600">
                  {book.statusLabel}
                </Text>
              </Box>
              <ChevronEnd />
            </Tap>
          )}
        </List>
      </Box>
    </Section>
  );
}

function Offers({ bookId }: { bookId: string }) {
  const i18n = useI18n();
  const { t, fmt, count } = i18n;
  const ids = offersFor(bookId);
  if (ids.length === 0) return null;
  const shopCount = new Set(ids.map((id) => listings[id].clubId)).size;
  const cheapest = Math.min(...ids.map((id) => listings[id].price));
  return (
    <Section
      title={t.sh_buyCopy}
      subtitle={fmt(t.sh_offersSub, { n: count(shopCount, 'shops'), p: money(cheapest) })}>
      <List>
        {ids.map((id) => {
          const offer = listingView(id, i18n);
          return (
            <Row
              key={id}
              onPress={() => router.push({ pathname: '/listing/[id]', params: { id } })}>
              <InitialTile
                initial={offer.shop.logo}
                bg={offer.shop.color}
                size={40}
                borderRadius={12}
              />
              <Box fill gap={4}>
                <Text weight="600" dir="auto" lines={1}>
                  {offer.shop.name}
                </Text>
                <Text
                  variant="cap"
                  color="n600">{`${offer.editionLabel} · ${offer.conditionLabel}`}</Text>
              </Box>
              <Box gap={4} align="flex-end">
                <Text weight="800">{offer.priceLabel}</Text>
                <Badge label={offer.stockShort} tone={offer.stockTone} />
              </Box>
            </Row>
          );
        })}
      </List>
      <HelpText icon="info" style={{ paddingHorizontal: 20 }}>
        {t.sh_ratingNote}
      </HelpText>
    </Section>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: 12,
    paddingTop: 4,
    paddingHorizontal: 20,
    paddingBottom: 24,
    backgroundColor: colors.i50,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 32,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.i200,
    backgroundColor: colors.white,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
});
