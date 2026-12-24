import { router } from 'expo-router';
import { useState } from 'react';

import { Box } from '@/components/box';
import { Artwork } from '@/components/brand';
import { Button, IconButton, Tap } from '@/components/button';
import { ClubTitle, openClub } from '@/components/club-row';
import { Chip, Segmented } from '@/components/controls';
import { BookCover } from '@/components/book-cover';
import { Badge, Card, EmptyState } from '@/components/display';
import { SearchField } from '@/components/fields';
import { Overlay, useOverlay } from '@/components/overlay';
import { ProfileButton } from '@/components/profile-button';
import { Body, Header, HScroll, Screen } from '@/components/screen';
import { JoinRequestSheet } from '@/components/sheets/club-sheets';
import { Text } from '@/components/text';
import { clubOrder, clubs } from '@/fixtures/clubs';
import { useI18n } from '@/i18n';
import { bookView } from '@/lib/books';
import { type ClubView, clubView, membershipLabel, membershipTones } from '@/lib/clubs';
import { useRouteState, useVariant } from '@/lib/navigation';
import { normalize } from '@/lib/search';

type ClubFilter = 'all' | 'ar' | 'en' | 'pub' | 'priv';

export default function ClubsScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const [view, setView] = useRouteState<'mine' | 'discover'>('view', 'mine');
  const { overlay, open, close } = useOverlay<'request'>();
  const [requested, setRequested] = useState('c3');
  return (
    <Screen>
      <Header
        style={{ paddingStart: 20 }}
        right={
          <>
            <IconButton
              icon="plus"
              label={t.createClub}
              onPress={() => router.push('/club/edit')}
            />
            <ProfileButton />
          </>
        }>
        <Text variant="h1" accessibilityRole="header" style={{ flex: 1 }}>
          {t.bookClubs}
        </Text>
      </Header>
      <Box px={20} pb={8}>
        <Segmented
          options={[
            { value: 'mine', label: t.myClubs },
            { value: 'discover', label: t.discoverClubs },
          ]}
          value={view}
          onChange={setView}
        />
      </Box>
      {view === 'mine' ? (
        <MyClubs onDiscover={() => setView('discover')} />
      ) : (
        <DiscoverClubs
          onRequest={(id) => {
            setRequested(id);
            open('request');
          }}
        />
      )}
      <Overlay visible={overlay === 'request'} onClose={close}>
        <JoinRequestSheet club={clubView(requested, i18n)} onClose={close} />
      </Overlay>
    </Screen>
  );
}

function MyClubs({ onDiscover }: { onDiscover: () => void }) {
  const i18n = useI18n();
  const { t } = i18n;
  if (useVariant() === 'empty') {
    return (
      <Body>
        <EmptyState
          pt={16}
          art={<Artwork name="connect" width={220} />}
          title={t.noClubsT}
          body={t.noClubsB}>
          <Button label={t.discoverClubs} onPress={onDiscover} style={{ alignSelf: 'stretch' }} />
          <Button
            variant="secondary"
            icon="plus"
            label={t.createClub}
            onPress={() => router.push('/club/edit')}
            style={{ alignSelf: 'stretch' }}
          />
        </EmptyState>
      </Body>
    );
  }
  const all = clubOrder.map((id) => clubView(id, i18n));
  const requests = all.filter(
    (club) => club.membership === 'pending' || club.membership === 'declined',
  );
  return (
    <Body px={20} pt={8} pb={20} gap={12}>
      {all
        .filter((club) => club.isMember)
        .map((club) => {
          const book = bookView(club.bookId, i18n);
          return (
            <Card
              key={club.id}
              gap={12}
              onPress={() => openClub(club.id)}
              accessibilityLabel={club.name}>
              <Box row gap={12}>
                <ClubTitle club={club} />
                {club.membership === 'owner' && <Badge label={t.owner} tone="orange" />}
              </Box>
              <Card tone="muted" row style={{ padding: 10 }}>
                <BookCover book={book} size="xs" />
                <Box fill gap={4}>
                  <Text variant="cap" color="n600">
                    {t.currentBook}
                  </Text>
                  <Text weight="600" dir={book.dir} lines={1}>
                    {book.title}
                  </Text>
                  <Text variant="cap" color="n600">
                    {club.scheduleLabel}
                  </Text>
                </Box>
              </Card>
              {club.id === 'c1' && (
                <Badge self="flex-start" icon="msg" tone="indigo" label={i18n.count(3, 'posts')} />
              )}
            </Card>
          );
        })}
      {requests.length > 0 && (
        <Text variant="overline" color="n600" accessibilityRole="header" style={{ paddingTop: 8 }}>
          {t.requests}
        </Text>
      )}
      {requests.map((club) => (
        <Card key={club.id} row gap={12} onPress={() => openClub(club.id)}>
          <ClubTitle club={club} />
          <Badge
            label={membershipLabel(club.membership, i18n)}
            tone={membershipTones[club.membership]}
          />
        </Card>
      ))}
    </Body>
  );
}

function DiscoverClubs({ onRequest }: { onRequest: (id: string) => void }) {
  const i18n = useI18n();
  const { t } = i18n;
  const [filter, setFilter] = useState<ClubFilter>('all');
  const [query, setQuery] = useState('');
  const filters: { value: ClubFilter; label: string }[] = [
    { value: 'all', label: t.any },
    { value: 'ar', label: t.arabic },
    { value: 'en', label: t.english },
    { value: 'pub', label: t.publicC },
    { value: 'priv', label: t.privateC },
  ];
  const shown = clubOrder.filter((id) => {
    const club = clubs[id];
    if (!normalize(`${club.name} ${club.description}`).includes(normalize(query))) return false;
    if (filter === 'ar') return club.lang !== 'en';
    if (filter === 'en') return club.lang !== 'ar';
    if (filter === 'pub') return !club.isPrivate;
    if (filter === 'priv') return club.isPrivate;
    return true;
  });
  return (
    <>
      <Box row px={20} pb={8}>
        <SearchField placeholder={t.searchClubs} onChangeText={setQuery} />
      </Box>
      <HScroll gap={8} style={{ paddingBottom: 8 }}>
        {filters.map((item) => (
          <Chip
            key={item.value}
            compact
            label={item.label}
            selected={filter === item.value}
            onPress={() => setFilter(item.value)}
          />
        ))}
      </HScroll>
      <Body px={20} pt={4} pb={20} gap={12}>
        {shown.map((id) => (
          <DiscoverCard key={id} club={clubView(id, i18n)} onRequest={() => onRequest(id)} />
        ))}
      </Body>
    </>
  );
}

function DiscoverCard({ club, onRequest }: { club: ClubView; onRequest: () => void }) {
  const i18n = useI18n();
  const { t } = i18n;
  const book = bookView(club.bookId, i18n);
  const join = () =>
    router.push({
      pathname: '/club/[id]',
      params: { id: club.id, membership: 'joined', toast: 'joinedToast' },
    });
  return (
    <Card gap={12}>
      <Tap
        onPress={() => openClub(club.id)}
        accessibilityLabel={club.name}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <ClubTitle club={club} />
      </Tap>
      <Text color="n600" dir="auto" lines={2}>
        {club.description}
      </Text>
      <Box row gap={8}>
        <BookCover book={book} size="xs" width={28} />
        <Text variant="cap" dir={book.dir} lines={1} style={{ flex: 1 }}>
          {book.title}
        </Text>
        {club.membership === 'none' ? (
          <Button
            compact
            icon="plus"
            iconSize={16}
            label={club.isPrivate ? t.requestJoin : t.join}
            onPress={club.isPrivate ? onRequest : join}
          />
        ) : (
          <Badge
            label={membershipLabel(club.membership, i18n)}
            tone={membershipTones[club.membership]}
          />
        )}
      </Box>
    </Card>
  );
}
