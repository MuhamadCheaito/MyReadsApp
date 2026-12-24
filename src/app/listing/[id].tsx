import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { BookLine, openBook } from '@/components/book-rows';
import { Box } from '@/components/box';
import { Button, IconButton, Tap } from '@/components/button';
import { Stepper } from '@/components/controls';
import { BookCover } from '@/components/book-cover';
import { Alert, Badge, Card, InitialTile, KeyValues } from '@/components/display';
import { Icon, Star } from '@/components/icon';
import { Dialog, Overlay, useOverlay } from '@/components/overlay';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { List, Row } from '@/components/section';
import { Span, Text } from '@/components/text';
import { useRouteToast, useToast } from '@/components/toast';
import { useI18n } from '@/i18n';
import { goBack } from '@/lib/navigation';
import { cartView, listingView, offersFor, parseCart, serializeCart } from '@/lib/shop';

export default function ListingScreen() {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const { id, cart: cartParam } = useLocalSearchParams<{ id: string; cart?: string }>();
  const listing = listingView(id, i18n);
  const { book, shop } = listing;
  const cart = cartView(parseCart(cartParam), i18n);
  const others = offersFor(listing.bookId).filter((other) => other !== listing.id);
  const [quantity, setQuantity] = useState(1);
  const { overlay, open, close } = useOverlay<'cartConflict'>();
  const showToast = useToast();
  const openCart = (value = cartParam) =>
    router.push({ pathname: '/cart', params: { cart: value } });
  useRouteToast({}, { label: t.sh_view, onPress: () => openCart() });

  const add = () => {
    if (cart.shop && cart.shop.clubId !== shop.clubId) return open('cartConflict');
    const next = serializeCart([{ listingId: listing.id, qty: quantity }]);
    router.setParams({ cart: next });
    showToast(t.sh_added, { label: t.sh_view, onPress: () => openCart(next) });
  };

  return (
    <Screen>
      <Header
        border
        title={shop.name}
        titleDir="auto"
        onBack={() => goBack({ pathname: '/club/[id]', params: { id: shop.clubId, tab: 'shop' } })}
        right={
          <IconButton
            icon="bag"
            badge={cart.count}
            label={fmt(t.sh_cartAria, { n: cart.count })}
            onPress={() => openCart()}
          />
        }
      />
      <Body>
        <Box align="center" gap={12} px={20} pt={20} pb={16} bg="i50">
          <BookCover book={book} size="l" />
          <Box align="center" gap={4}>
            <Text variant="h2" center accessibilityRole="header">
              {book.title}
            </Text>
            <Text color="n600" center>
              {book.author}
            </Text>
          </Box>
          <Box row wrap gap={6} justify="center">
            <Badge tone="indigo" label={listing.conditionLabel} />
            <Badge label={listing.formatLabel} />
            <Badge label={listing.langLabel} />
          </Box>
        </Box>
        <Box px={20} pt={16} pb={20} gap={16}>
          <Box row wrap gap={12} justify="space-between">
            <Text weight="800" style={{ fontSize: 26, lineHeight: 32 }}>
              {listing.priceLabel}
            </Text>
            <Badge
              icon={listing.available ? 'check' : 'x'}
              tone={listing.stockTone}
              label={listing.stockLabel}
            />
          </Box>
          {!!listing.noteLabel && <Text color="n600">{listing.noteLabel}</Text>}
          <Card row gap={12}>
            <InitialTile initial={shop.logo} bg={shop.color} size={44} borderRadius={12} />
            <Box fill gap={4}>
              <Text variant="cap" color="n600">
                {t.sh_soldBy}
              </Text>
              <Text weight="600" dir="auto">
                {shop.name}
              </Text>
              <Box row gap={4} align="flex-start">
                <Icon name="thumb" size={16} color="n600" />
                <Text variant="cap" color="n600" style={{ flex: 1 }}>
                  {shop.feedback}
                </Text>
              </Box>
            </Box>
          </Card>
          <KeyValues
            rows={[
              [t.edition, listing.editionLabel],
              [t.language, listing.langLabel],
              [t.sh_format, listing.formatLabel],
              [t.sh_condition, listing.conditionLabel],
              [t.sh_delivery, shop.deliverySummary],
              [t.sh_returns, t.sh_returnsShort],
            ]}
          />
          <Alert tone="info" icon="box" text={t.sh_physicalNote} />
          <Card tone="muted">
            <Text variant="overline" color="n600">
              {t.sh_aboutBook}
            </Text>
            <Tap
              onPress={() => openBook(book.id)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <BookLine
                book={book}
                sub={
                  <Box row gap={4}>
                    <Star />
                    <Text variant="cap" color="n600" style={{ flexShrink: 1 }}>
                      <Span color="ink">{book.ratingText}</Span>
                      {` ${t.sh_readerRating}`}
                    </Text>
                  </Box>
                }
              />
              <Text weight="600" color="i600">
                {t.sh_bookPage}
              </Text>
            </Tap>
            <Text variant="cap" color="n600">
              {t.sh_ratingNote}
            </Text>
          </Card>
          {others.length > 0 && (
            <Box gap={8}>
              <Text variant="h3" accessibilityRole="header">
                {fmt(t.sh_otherShops, { n: others.length })}
              </Text>
              <List card>
                {others.map((otherId) => {
                  const other = listingView(otherId, i18n);
                  return (
                    <Row
                      key={otherId}
                      onPress={() =>
                        router.push({ pathname: '/listing/[id]', params: { id: otherId } })
                      }>
                      <InitialTile
                        initial={other.shop.logo}
                        bg={other.shop.color}
                        size={36}
                        borderRadius={12}
                      />
                      <Box fill gap={4}>
                        <Text weight="600" dir="auto" lines={1}>
                          {other.shop.name}
                        </Text>
                        <Text
                          variant="cap"
                          color="n600">{`${other.conditionLabel} · ${other.formatLabel}`}</Text>
                      </Box>
                      <Text weight="800">{other.priceLabel}</Text>
                    </Row>
                  );
                })}
              </List>
            </Box>
          )}
        </Box>
      </Body>
      <ActionBar>
        {listing.available > 0 ? (
          <>
            <Stepper value={quantity} min={1} max={listing.available} onChange={setQuantity} />
            <Button grow icon="bag" label={t.sh_addToCart} onPress={add} />
          </>
        ) : (
          <>
            <Button grow disabled label={t.sh_outOfStock} />
            <Button grow variant="secondary" icon="bell" label={t.sh_notifyMe} />
          </>
        )}
      </ActionBar>
      <Overlay visible={!!overlay} onClose={close}>
        <Dialog
          regular
          title={t.sh_conflictT}
          body={
            <Text color="n600">
              {`${t.sh_conflictB1} `}
              <Span color="ink">{cart.shop?.name ?? ''}</Span>
              {`. ${t.sh_conflictB2} `}
              <Span color="ink">{shop.name}</Span>?
            </Text>
          }
          cancelLabel={t.sh_keepCart}
          confirmLabel={t.sh_replaceCart}
          confirmVariant="primary"
          onCancel={close}
          onConfirm={() => {
            close();
            openCart(serializeCart([{ listingId: listing.id, qty: quantity }]));
          }}
        />
      </Overlay>
    </Screen>
  );
}
