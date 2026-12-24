import { router, useLocalSearchParams } from 'expo-router';

import { BookCard, openBook } from '@/components/book-rows';
import { Box } from '@/components/box';
import { IconButton } from '@/components/button';
import { ClubRow } from '@/components/club-row';
import { Avatar, Banner, Card, HeroIcon, Stat } from '@/components/display';
import { HighlightCard } from '@/components/highlight-card';
import { Stars } from '@/components/icon';
import { Overlay, useOverlay } from '@/components/overlay';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { List, Section } from '@/components/section';
import { ReportSheet } from '@/components/sheets/report-sheet';
import { SpoilerCover } from '@/components/spoiler';
import { Text } from '@/components/text';
import { highlights } from '@/fixtures/highlights';
import { me, users } from '@/fixtures/people';
import { reviews } from '@/fixtures/reviews';
import { num, useI18n } from '@/i18n';
import { bookView, libraryIds } from '@/lib/books';
import { clubView } from '@/lib/clubs';
import { goBack } from '@/lib/navigation';
import { PROFILE_REVIEWS, READ_BEFORE_MYREADS, readerTotals } from '@/lib/profile';

/** What each reader is currently reading. Readers without an entry show the default. */
const currentBook: Record<string, string> = { me: 'b1', u1: 'b9' };
const sharedClubs = ['c1', 'c2'];

export default function UserScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = users[id] ?? users.u1;
  const isMe = user.id === me.id;
  const { overlay, open, close } = useOverlay<'report'>();
  return (
    <Screen>
      <Header
        onBack={() => goBack(isMe ? '/profile' : '/home')}
        right={
          !isMe && <IconButton icon="flag" label={t.reportUser} onPress={() => open('report')} />
        }
      />
      {isMe && <Banner tone="indigo" icon="eye" text={t.previewingBanner} />}
      <Body>
        <Box align="center" gap={8} px={20} pt={12}>
          <Avatar initials={user.initials} color={user.color} size={80} />
          <Text variant="h2" center accessibilityRole="header">
            {user.name}
          </Text>
          <Text color="n600" center>{`@${user.handle}`}</Text>
          {!user.isPrivate && !!user.bio && <Text center>{user.bio}</Text>}
        </Box>
        {user.isPrivate ? (
          <Box px={20} pt={20}>
            <Card tone="muted" style={{ padding: 24, alignItems: 'center' }}>
              <HeroIcon icon="lock" tone="indigo" size={56} />
              <Text variant="h3" center>
                {t.privT}
              </Text>
              <Text color="n600" center>
                {t.privB}
              </Text>
            </Card>
          </Box>
        ) : (
          <PublicDetails userId={user.id} />
        )}
        <BottomInset min={24} />
      </Body>
      <Overlay visible={!!overlay} onClose={close}>
        <ReportSheet onClose={close} />
      </Overlay>
    </Screen>
  );
}

function PublicDetails({ userId }: { userId: string }) {
  const i18n = useI18n();
  const { t } = i18n;
  const isMe = userId === me.id;
  const book = bookView(currentBook[userId] ?? 'b4', i18n);
  const userReviews = reviews.filter((review) => review.userId === userId).slice(0, 2);
  const highlight = isMe ? highlights.find((item) => item.visibility === 'pub') : undefined;
  const totals = readerTotals[userId] ?? {
    read: libraryIds('read').length + READ_BEFORE_MYREADS,
    reviews: PROFILE_REVIEWS,
    clubs: sharedClubs.length,
  };
  return (
    <>
      <Box row gap={8} px={20} pt={12}>
        <Stat label={t.readN} value={num(totals.read)} />
        <Stat label={t.reviewsN} value={num(totals.reviews)} />
        <Stat label={t.clubsN} value={num(totals.clubs)} />
      </Box>
      <Section title={t.currentlyReading}>
        <Box px={20}>
          <BookCard book={book} onPress={() => openBook(book.id)} />
        </Box>
      </Section>
      {userReviews.length > 0 && (
        <Section title={t.reviewsN}>
          <Box px={20} gap={8}>
            {userReviews.map((review) => {
              const reviewed = bookView(review.bookId, i18n);
              return (
                <Card
                  key={review.id}
                  onPress={() =>
                    router.push({ pathname: '/review/[id]', params: { id: review.id } })
                  }>
                  <Box row gap={8}>
                    <Text weight="600" dir={reviewed.dir} lines={1} style={{ flex: 1 }}>
                      {reviewed.title}
                    </Text>
                    <Stars value={review.stars} />
                  </Box>
                  {review.spoiler ? (
                    <SpoilerCover label={t.spoilerHidden} />
                  ) : (
                    <Text dir="auto" lines={3}>
                      {review.text}
                    </Text>
                  )}
                </Card>
              );
            })}
          </Box>
        </Section>
      )}
      {highlight && (
        <Section title={t.publicHighlights}>
          <Box px={20}>
            <HighlightCard highlight={highlight} />
          </Box>
        </Section>
      )}
      {!isMe && (
        <Section title={t.clubsCommon}>
          <List>
            {sharedClubs.map((clubId) => (
              <ClubRow key={clubId} club={clubView(clubId, i18n)} trailing={null} />
            ))}
          </List>
        </Section>
      )}
    </>
  );
}
