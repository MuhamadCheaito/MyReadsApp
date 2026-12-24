import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';

import { openBook } from '@/components/book-rows';
import { Box } from '@/components/box';
import { Button, Tap } from '@/components/button';
import { ClubRow } from '@/components/club-row';
import { Segmented } from '@/components/controls';
import { BookTile } from '@/components/book-tile';
import { EmptyState, Grid, Skeleton } from '@/components/display';
import { EventsPanel } from '@/components/events-panel';
import { SearchField } from '@/components/fields';
import { Icon } from '@/components/icon';
import { ProfileButton } from '@/components/profile-button';
import { Body, Header, HScroll, Screen } from '@/components/screen';
import { List, Section } from '@/components/section';
import { Text } from '@/components/text';
import { genres } from '@/fixtures/books';
import { useI18n } from '@/i18n';
import { bookViews } from '@/lib/books';
import { clubView } from '@/lib/clubs';
import { DESIGN_TODAY } from '@/lib/dates';
import { useRouteState, useVariant } from '@/lib/navigation';
import type { GenreId } from '@/types';

const tileIds: GenreId[] = ['lit', 'cls', 'poe', 'his', 'sci', 'phi', 'hst', 'rom'];
const popularArabic = ['b1', 'b4', 'b7', 'b13', 'b11'];
const popularEnglish = ['b2', 'b10', 'b8', 'b3', 'b14'];

export default function DiscoverScreen() {
  const { t } = useI18n();
  const variant = useVariant();
  const { today } = useLocalSearchParams<{ today?: string }>();
  const [tab, setTab] = useRouteState<'browse' | 'events'>('tab', 'browse');
  return (
    <Screen>
      <Header style={{ paddingStart: 20 }} right={<ProfileButton />}>
        <Text variant="h1" accessibilityRole="header" style={{ flex: 1 }}>
          {t.discover}
        </Text>
      </Header>
      <Box row px={20} pb={8}>
        <SearchField placeholder={t.searchPh} onPress={() => router.push('/search')} />
      </Box>
      <Box px={20} pb={4}>
        <Segmented
          options={[
            { value: 'browse', label: t.ev_browse },
            { value: 'events', label: t.ev_events },
          ]}
          value={tab}
          onChange={setTab}
        />
      </Box>
      {variant === 'offline' ? (
        <Body>
          <EmptyState pt={56} icon="wifiOff" tone="red" title={t.cantLoad} body={t.cantLoadSub}>
            <Button
              variant="secondary"
              icon="refresh"
              label={t.retry}
              onPress={() => router.setParams({ v: '' })}
            />
          </EmptyState>
        </Body>
      ) : variant === 'loading' ? (
        <Body px={20} pt={16}>
          <Grid gap={10}>
            {[0, 1, 2, 3].map((key) => (
              <Skeleton key={key} height={84} />
            ))}
          </Grid>
        </Body>
      ) : tab === 'events' ? (
        <EventsPanel today={today || DESIGN_TODAY} />
      ) : (
        <BrowsePanel />
      )}
    </Screen>
  );
}

function BrowsePanel() {
  const i18n = useI18n();
  const { t, loc } = i18n;
  return (
    <Body pb={24}>
      <Section title={t.browseGenres} pt={12}>
        <Box px={20}>
          <Grid gap={10}>
            {tileIds.map((id) => {
              const genre = genres[id];
              return (
                <Tap
                  key={id}
                  onPress={() => router.push({ pathname: '/genre/[id]', params: { id } })}
                  style={[styles.tile, { backgroundColor: genre.bg }]}>
                  <Icon name={genre.icon} tint={genre.fg} />
                  <Text weight="700" tint={genre.fg} style={{ fontSize: 15 }}>
                    {loc(genre.label)}
                  </Text>
                </Tap>
              );
            })}
          </Grid>
        </Box>
      </Section>
      <Section title={t.popularArabic}>
        <HScroll>
          {bookViews(popularArabic, i18n).map((book) => (
            <BookTile key={book.id} book={book} onPress={() => openBook(book.id)} />
          ))}
        </HScroll>
      </Section>
      <Section title={t.popularEnglish}>
        <HScroll>
          {bookViews(popularEnglish, i18n).map((book) => (
            <BookTile key={book.id} book={book} onPress={() => openBook(book.id)} />
          ))}
        </HScroll>
      </Section>
      <Section
        title={t.clubsToExplore}
        action={t.seeAll}
        onAction={() => router.navigate({ pathname: '/clubs', params: { view: 'discover' } })}>
        <List>
          {['c3', 'c5'].map((id) => (
            <ClubRow key={id} club={clubView(id, i18n)} />
          ))}
        </List>
      </Section>
    </Body>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexGrow: 1,
    minHeight: 84,
    borderRadius: 18,
    padding: 12,
    justifyContent: 'space-between',
    gap: 8,
  },
});
