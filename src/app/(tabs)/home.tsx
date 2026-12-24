import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { openBook } from '@/components/book-rows';
import { Box } from '@/components/box';
import { Artwork } from '@/components/brand';
import { Button, IconButton, Tap } from '@/components/button';
import { BookCover } from '@/components/book-cover';
import { BookTile } from '@/components/book-tile';
import {
  Avatar,
  Badge,
  Banner,
  Card,
  GoalRing,
  InitialTile,
  Progress,
  Skeleton,
} from '@/components/display';
import { EventBanner, EventRow } from '@/components/event-row';
import { ChevronEnd } from '@/components/icon';
import { Overlay, useOverlay } from '@/components/overlay';
import { ProfileButton } from '@/components/profile-button';
import { Body, Header, HScroll, Screen } from '@/components/screen';
import { List, Row, Section } from '@/components/section';
import { BookSheets, type BookSheetName } from '@/components/sheets/book-sheets';
import { Span, Text } from '@/components/text';
import { useRouteToast } from '@/components/toast';
import { homeActivity, unreadCount } from '@/fixtures/notifications';
import { useI18n } from '@/i18n';
import { type BookView, bookViews, libraryIds } from '@/lib/books';
import { DESIGN_TODAY } from '@/lib/dates';
import { homeEvents } from '@/lib/events';
import { goalView } from '@/lib/goal';
import { useVariant } from '@/lib/navigation';
import { colors, radius } from '@/theme/tokens';

const recommendedIds = ['b10', 'b12', 'b4', 'b6', 'b13'];

export default function HomeScreen() {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const variant = useVariant();
  const { setup } = useLocalSearchParams<{ setup?: string }>();
  const [dismissed, setDismissed] = useState(false);
  const { overlay, open, close } = useOverlay<BookSheetName>();
  const [bookId, setBookId] = useState('b1');
  useRouteToast();

  const goal = goalView(i18n);
  const { featured, more } = homeEvents(DESIGN_TODAY);

  return (
    <Screen>
      <Header
        style={{ paddingStart: 16 }}
        right={
          <>
            <IconButton icon="search" label={t.search} onPress={() => router.push('/search')} />
            <IconButton
              icon="bell"
              badge={unreadCount}
              label={fmt(t.notifAria, { n: unreadCount })}
              onPress={() => router.push('/notifications')}
            />
            <ProfileButton />
          </>
        }>
        <Box fill>
          <Artwork name="mark" width={40} label="MyReads" />
        </Box>
      </Header>
      {variant === 'offline' && (
        <Banner
          tone="amber"
          icon="wifiOff"
          text={t.offlineBanner}
          action={t.retry}
          onAction={() => router.setParams({ v: '' })}
        />
      )}
      {variant === 'loading' ? (
        <HomeSkeleton />
      ) : (
        <Body pb={24}>
          <Box px={20} pt={4} gap={4}>
            <Text variant="h1" accessibilityRole="header">
              {t.greetEve}
            </Text>
            <Text color="n600">{goal.homeLine}</Text>
          </Box>
          {!!setup && !dismissed && <SetupCard onDismiss={() => setDismissed(true)} />}

          <Section
            title={t.currentlyReading}
            action={t.seeAll}
            onAction={() =>
              router.navigate({ pathname: '/library', params: { view: 'books', shelf: 'cur' } })
            }>
            <HScroll>
              {bookViews(libraryIds('cur'), i18n).map((book) => (
                <ReadingCard
                  key={book.id}
                  book={book}
                  onUpdate={() => {
                    setBookId(book.id);
                    open('progress');
                  }}
                />
              ))}
            </HScroll>
          </Section>

          <Box px={20} pt={16}>
            <Card
              tone="soft"
              row
              gap={16}
              onPress={() => router.navigate({ pathname: '/library', params: { view: 'stats' } })}>
              <GoalRing percent={goal.percent} size={64}>
                <Text
                  weight="800"
                  style={{ fontSize: 15, lineHeight: 18 }}>{`${goal.percent}%`}</Text>
              </GoalRing>
              <Box fill gap={4}>
                <Text variant="h3">{goal.title}</Text>
                <Text color="n600">{goal.line}</Text>
                <Badge
                  self="flex-start"
                  icon="check"
                  tone={goal.behind ? 'amber' : 'green'}
                  label={goal.status}
                />
              </Box>
              <ChevronEnd />
            </Card>
          </Box>

          <Section
            title={t.ev_homeT}
            action={t.ev_seeAll}
            onAction={() => router.navigate({ pathname: '/discover', params: { tab: 'events' } })}>
            <Box px={20}>
              <EventBanner event={featured} today={DESIGN_TODAY} />
            </Box>
            <List>
              {more.map((event) => (
                <EventRow key={event.id} event={event} today={DESIGN_TODAY} />
              ))}
            </List>
          </Section>

          <Section title={t.recommended} subtitle={t.becauseClassics}>
            <HScroll>
              {bookViews(recommendedIds, i18n).map((book) => (
                <BookTile key={book.id} book={book} showRating onPress={() => openBook(book.id)} />
              ))}
            </HScroll>
          </Section>

          <Section
            title={t.fromClubs}
            action={t.seeAll}
            onAction={() => router.navigate({ pathname: '/clubs', params: { view: 'mine' } })}>
            <List>
              {homeActivity(i18n).map((item) => (
                <Row key={item.id} top onPress={() => router.push(item.href)}>
                  {item.square ? (
                    <InitialTile
                      initial={item.initials}
                      bg={item.color}
                      size={36}
                      borderRadius={10}
                    />
                  ) : (
                    <Avatar initials={item.initials} color={item.color} />
                  )}
                  <Box fill gap={4}>
                    <Text>
                      <Span>{item.who}</Span>
                      {item.what}
                    </Text>
                    <Text weight="500" dir="auto" lines={2}>
                      {item.subject}
                    </Text>
                    <Text variant="cap" color="n600">
                      {item.time}
                    </Text>
                  </Box>
                </Row>
              ))}
            </List>
          </Section>
        </Body>
      )}
      <Overlay visible={!!overlay && (overlay as string) !== 'quickAdd'} onClose={close}>
        <BookSheets name={overlay} bookId={bookId} open={open} close={close} />
      </Overlay>
    </Screen>
  );
}

function ReadingCard({ book, onUpdate }: { book: BookView; onUpdate: () => void }) {
  const { t } = useI18n();
  return (
    <Card row gap={12} style={{ width: 280, padding: 12, alignItems: 'flex-start' }}>
      <Tap onPress={() => openBook(book.id)} accessibilityLabel={book.title}>
        <BookCover book={book} size="m" width={72} titleSize={10} />
      </Tap>
      <Box fill gap={6}>
        <Tap onPress={() => openBook(book.id)}>
          <Text variant="h3" dir={book.dir} lines={2}>
            {book.title}
          </Text>
        </Tap>
        <Text variant="cap" color="n600" dir={book.dir} lines={1}>
          {book.author}
        </Text>
        <Progress percent={book.percent} />
        <Text variant="cap" color="n600">
          {book.progressLine}
        </Text>
        <Button
          variant="secondary"
          compact
          label={t.updateProgress}
          onPress={onUpdate}
          style={{ alignSelf: 'flex-start' }}
        />
      </Box>
    </Card>
  );
}

function SetupCard({ onDismiss }: { onDismiss: () => void }) {
  const { t } = useI18n();
  return (
    <Box px={20} pt={16}>
      <View style={styles.setup}>
        <View pointerEvents="none" style={styles.setupGlow} />
        <Box row gap={8} align="flex-start">
          <Box fill gap={4}>
            <Text variant="h3" color="white">
              {t.setupT}
            </Text>
            <Text color="i200">{t.setupB}</Text>
          </Box>
          <IconButton
            icon="x"
            size={20}
            tint={colors.white}
            label={t.dismiss}
            onPress={onDismiss}
            style={{ marginTop: -8, marginEnd: -8 }}
          />
        </Box>
        <Button
          compact
          label={t.setupCta}
          trailingIcon="arrowR"
          onPress={() => router.push('/interests')}
          style={{ alignSelf: 'flex-start' }}
        />
      </View>
    </Box>
  );
}

function HomeSkeleton() {
  return (
    <Body px={20} pt={8}>
      <Box gap={8}>
        <Skeleton height={28} width="70%" />
        <Skeleton height={16} width="85%" />
      </Box>
      <Box pt={28} gap={12}>
        <Skeleton height={18} width="40%" />
        <Box row gap={12} style={{ overflow: 'hidden' }}>
          <Skeleton height={150} width={272} />
          <Skeleton height={150} width={60} />
        </Box>
        <Skeleton height={104} />
      </Box>
      <Box pt={28} gap={12}>
        <Skeleton height={18} width="50%" />
        <Box row gap={12} style={{ overflow: 'hidden' }}>
          <Skeleton height={144} width={96} />
          <Skeleton height={144} width={96} />
          <Skeleton height={144} width={96} />
        </Box>
      </Box>
    </Body>
  );
}

const styles = StyleSheet.create({
  setup: {
    gap: 12,
    padding: 16,
    borderRadius: radius.card,
    backgroundColor: colors.i900,
    overflow: 'hidden',
  },
  setupGlow: {
    position: 'absolute',
    end: -30,
    top: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.white,
    opacity: 0.06,
  },
});
