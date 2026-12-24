import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { books } from '@/fixtures/books';
import { listingOrder, listings } from '@/fixtures/shops';
import { useI18n } from '@/i18n';
import type { ClubView } from '@/lib/clubs';
import { bookMatches } from '@/lib/search';
import { type ListingView, listingView, shopView } from '@/lib/shop';
import { useToggleSet } from '@/lib/use-toggle-set';

import { Box } from './box';
import { Button, IconButton, Tap } from './button';
import { Chip, RadioRow } from './controls';
import { BookCover } from './book-cover';
import { Alert, Badge, EmptyState, Grid } from './display';
import { HelpText, SearchField } from './fields';
import { Overlay, Sheet } from './overlay';
import { HScroll } from './screen';
import { ShopBanner } from './shop-banner';
import { Text } from './text';

type SortKey = 'feat' | 'low' | 'high' | 'new';
type FilterKey = 'stock' | 'ar' | 'en' | 'new' | 'used';
const opposite: Partial<Record<FilterKey, FilterKey>> = {
  ar: 'en',
  en: 'ar',
  new: 'used',
  used: 'new',
};

type StorefrontProps = {
  club: ClubView;
  hidden: boolean;
  sortOpen: boolean;
  onSort: () => void;
  onCloseSort: () => void;
};

/** The Shop tab of a club: what buyers see. */
export function ClubStorefront({ club, hidden, sortOpen, onSort, onCloseSort }: StorefrontProps) {
  const i18n = useI18n();
  const { t, count } = i18n;
  const shop = shopView(club.id, i18n);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('feat');
  const [filters, , setFilters] = useToggleSet<FilterKey>([]);

  const toggle = (key: FilterKey) =>
    setFilters((current) =>
      current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current.filter((item) => item !== opposite[key]), key],
    );
  const tests: Record<FilterKey, (item: ListingView) => boolean> = {
    stock: (item) => item.available > 0,
    ar: (item) => item.lang === 'ar',
    en: (item) => item.lang === 'en',
    new: (item) => item.condition === 'new',
    used: (item) => item.condition !== 'new',
  };
  const compare: Record<SortKey, (a: ListingView, b: ListingView) => number> = {
    feat: () => 0,
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    new: (a, b) => b.addedRank - a.addedRank,
  };
  const items = listingOrder
    .filter(
      (id) =>
        listings[id].clubId === club.id &&
        ['pub', 'unavail'].includes(listings[id].status) &&
        bookMatches(books[listings[id].bookId].id, query),
    )
    .map((id) => listingView(id, i18n))
    .filter((item) => filters.every((key) => tests[key](item)))
    .sort(compare[sort]);
  const chips: [FilterKey, string][] = [
    ['stock', t.sh_f_instock],
    ['ar', t.arabic],
    ['en', t.english],
    ['new', t.sh_f_new],
    ['used', t.sh_f_used],
  ];

  return (
    <Box pt={16} gap={12}>
      <Box px={20} gap={12}>
        <ShopBanner
          logo={shop.logo}
          color={shop.color}
          name={shop.name}
          detail={shop.feedback}
          detailIcon="thumb"
        />
        <HelpText icon="truck">{`${shop.deliverySummary} · ${t.sh_physicalShort}`}</HelpText>
        {hidden && <Alert tone="warn" icon="eyeOff" text={t.sh_hiddenOwnerNote} />}
        <Box row gap={8}>
          <SearchField placeholder={t.sh_searchShop} onChangeText={setQuery} />
          <IconButton icon="sort" label={t.sortBy} onPress={onSort} />
        </Box>
      </Box>
      <HScroll gap={8}>
        {chips.map(([key, label]) => (
          <Chip
            key={key}
            compact
            check
            label={label}
            selected={filters.includes(key)}
            onPress={() => toggle(key)}
          />
        ))}
      </HScroll>
      <Box px={20} gap={12}>
        <Text
          variant="cap"
          color="n600">{`${count(items.length, 'books')} · ${t[`sh_sort_${sort}`]}`}</Text>
        {items.length === 0 && (
          <EmptyState pt={16} pb={16} body={t.sh_noMatch}>
            <Button
              variant="secondary"
              compact
              label={t.clearFilters}
              onPress={() => setFilters([])}
            />
          </EmptyState>
        )}
        <Grid>
          {items.map((item) => (
            <ProductTile key={item.id} item={item} />
          ))}
        </Grid>
        {club.membership === 'owner' && (
          <Button
            variant="secondary"
            icon="chart"
            label={t.sh_sellerDash}
            onPress={() =>
              router.push({ pathname: '/club/[id]/shop-admin', params: { id: club.id } })
            }
          />
        )}
      </Box>
      <Overlay visible={sortOpen} onClose={onCloseSort}>
        <Sheet title={t.sortBy} onClose={onCloseSort}>
          {(['feat', 'low', 'high', 'new'] as const).map((key) => (
            <RadioRow
              key={key}
              label={t[`sh_sort_${key}`]}
              selected={sort === key}
              onPress={() => {
                setSort(key);
                onCloseSort();
              }}
            />
          ))}
        </Sheet>
      </Overlay>
    </Box>
  );
}

function ProductTile({ item }: { item: ListingView }) {
  const { book } = item;
  return (
    <Tap
      accessibilityLabel={`${book.title}, ${item.priceLabel}`}
      onPress={() => router.push({ pathname: '/listing/[id]', params: { id: item.id } })}
      style={{ gap: 6 }}>
      <BookCover book={book} size="fluid" />
      <Text variant="label" weight="700" dir={book.dir} lines={2}>
        {book.title}
      </Text>
      <Text variant="cap" color="n600" dir={book.dir} lines={1}>
        {book.author}
      </Text>
      <Text variant="cap" color="n600">{`${item.conditionLabel} · ${item.formatLabel}`}</Text>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 4,
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
        <Text weight="800">{item.priceLabel}</Text>
        <Badge label={item.stockShort} tone={item.stockTone} />
      </View>
    </Tap>
  );
}
