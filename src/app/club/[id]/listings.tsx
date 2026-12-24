import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Box } from '@/components/box';
import { Button, IconButton, Tap } from '@/components/button';
import { Stepper, TabStrip } from '@/components/controls';
import { BookCover } from '@/components/book-cover';
import { Badge, EmptyState, type Tone } from '@/components/display';
import { SearchField } from '@/components/fields';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { List, Row } from '@/components/section';
import { Text } from '@/components/text';
import { listingOrder, listings } from '@/fixtures/shops';
import { useI18n } from '@/i18n';
import { goBack, useRouteState } from '@/lib/navigation';
import { bookMatches } from '@/lib/search';
import { type ListingView, listingView } from '@/lib/shop';
import type { ListingStatus } from '@/types';

const statuses: ListingStatus[] = ['pub', 'draft', 'unavail', 'arch'];
const statusTones: Record<ListingStatus, Tone> = {
  pub: 'green',
  draft: 'neutral',
  unavail: 'amber',
  arch: 'neutral',
};

export default function ListingsScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const { id } = useLocalSearchParams<{ id: string }>();
  const [tab, setTab] = useRouteState<'all' | ListingStatus>('tab', 'all');
  const [query, setQuery] = useState('');
  const mine = listingOrder.filter((listingId) => listings[listingId].clubId === id);
  const shown = mine.filter(
    (listingId) =>
      (tab === 'all' || listings[listingId].status === tab) &&
      bookMatches(listings[listingId].bookId, query),
  );
  const edit = (listing?: string) =>
    router.push({ pathname: '/club/[id]/listing-edit', params: { id, listing } });
  return (
    <Screen>
      <Header
        border
        title={t.sh_listings}
        onBack={() => goBack({ pathname: '/club/[id]/shop-admin', params: { id } })}
        right={<IconButton icon="plus" label={t.sh_addListing} onPress={() => edit()} />}
      />
      <Box row px={20} pt={12} pb={4}>
        <SearchField placeholder={t.sh_searchListings} onChangeText={setQuery} />
      </Box>
      <TabStrip
        tabs={[
          { value: 'all', label: t.sh_st_all, count: mine.length },
          ...statuses.map((status) => ({
            value: status,
            label: t[`sh_st_${status}`],
            count: mine.filter((listingId) => listings[listingId].status === status).length,
          })),
        ]}
        value={tab}
        onChange={setTab}
      />
      <Body pb={16}>
        {shown.length === 0 && <EmptyState icon="library" body={t.sh_noListings} />}
        <List>
          {shown.map((listingId) => (
            <ListingRow
              key={listingId}
              listing={listingView(listingId, i18n)}
              onEdit={() => edit(listingId)}
            />
          ))}
        </List>
      </Body>
      <ActionBar>
        <Button grow icon="plus" label={t.sh_addListing} onPress={() => edit()} />
      </ActionBar>
    </Screen>
  );
}

function ListingRow({ listing, onEdit }: { listing: ListingView; onEdit: () => void }) {
  const { t } = useI18n();
  const [stock, setStock] = useState(listing.stock);
  const { book } = listing;
  return (
    <Row top>
      <Tap onPress={onEdit} accessibilityLabel={book.title}>
        <BookCover book={book} />
      </Tap>
      <Box fill gap={4}>
        <Tap onPress={onEdit}>
          <Text variant="h3" dir={book.dir} lines={2}>
            {book.title}
          </Text>
        </Tap>
        <Text
          variant="cap"
          color="n600">{`${listing.conditionLabel} · ${listing.formatLabel} · ${listing.priceLabel}`}</Text>
        <Box row wrap gap={6}>
          <Badge label={t[`sh_st_${listing.status}`]} tone={statusTones[listing.status]} />
          {listing.status === 'pub' && stock > 0 && stock <= 2 && (
            <Badge label={t.sh_lowStock} tone="amber" />
          )}
        </Box>
        <Box row gap={8} pt={4}>
          <Text variant="cap" color="n600">
            {t.sh_stock}
          </Text>
          <Stepper value={stock} onChange={setStock} />
        </Box>
      </Box>
    </Row>
  );
}
