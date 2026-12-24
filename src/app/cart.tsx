import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Box } from '@/components/box';
import { Button, Tap } from '@/components/button';
import { Stepper } from '@/components/controls';
import { BookCover } from '@/components/book-cover';
import { Alert, Badge, EmptyState, InitialTile, KeyValues } from '@/components/display';
import { HelpText } from '@/components/fields';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { money, useI18n } from '@/i18n';
import { goBack } from '@/lib/navigation';
import { type CartLine, cartView, parseCart, serializeCart } from '@/lib/shop';
import { colors } from '@/theme/tokens';

export default function CartScreen() {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const { cart: cartParam } = useLocalSearchParams<{ cart?: string }>();
  const lines = parseCart(cartParam);
  const cart = cartView(lines, i18n);
  const back = () => goBack('/clubs');
  const update = (next: CartLine[]) => router.setParams({ cart: serializeCart(next) });

  if (!cart.shop) {
    return (
      <Screen>
        <Header border title={t.sh_cart} onBack={back} />
        <Body>
          <EmptyState pt={64} icon="bag" title={t.sh_emptyCartT} body={t.sh_emptyCartB}>
            <Button
              label={t.sh_browseShops}
              onPress={() => router.navigate({ pathname: '/clubs', params: { view: 'discover' } })}
            />
          </EmptyState>
        </Body>
      </Screen>
    );
  }

  return (
    <Screen>
      <Header border title={t.sh_cart} onBack={back} />
      <Body px={20} pt={16} pb={20} gap={16}>
        <Box row gap={12}>
          <InitialTile initial={cart.shop.logo} bg={cart.shop.color} size={44} borderRadius={12} />
          <Box fill gap={4}>
            <Text weight="600" dir="auto">
              {cart.shop.name}
            </Text>
            <Text variant="cap" color="n600">
              {t.sh_oneShop}
            </Text>
          </Box>
        </Box>
        {cart.items
          .filter((item) => item.priceChanged)
          .map((item) => (
            <Alert
              key={item.listingId}
              tone="warn"
              icon="alert"
              title={t.sh_priceChangedT}
              text={`${i18n.name(item.listing.book.title)} ${fmt(t.sh_priceChangedB, { now: item.listing.priceLabel, was: money(item.previousPrice ?? 0) })}`}
            />
          ))}
        {cart.hasSoldOut && <Alert tone="error" icon="alert" text={t.sh_oosInCart} />}
        <View>
          {cart.items.map(({ listing, qty, soldOut, priceChanged, previousPrice, listingId }) => (
            <View key={listingId} style={styles.line}>
              <Tap
                accessibilityLabel={listing.book.title}
                onPress={() =>
                  router.push({ pathname: '/listing/[id]', params: { id: listingId } })
                }>
                <BookCover book={listing.book} />
              </Tap>
              <Box fill gap={6}>
                <Text variant="h3" dir={listing.book.dir} lines={2}>
                  {listing.book.title}
                </Text>
                <Text
                  variant="cap"
                  color="n600">{`${listing.conditionLabel} · ${listing.formatLabel} · ${listing.langLabel}`}</Text>
                <Box row wrap gap={8}>
                  <Text weight="800">{listing.priceLabel}</Text>
                  {priceChanged && (
                    <Text
                      variant="cap"
                      weight="800"
                      color="n500"
                      style={{ textDecorationLine: 'line-through' }}>
                      {money(previousPrice ?? 0)}
                    </Text>
                  )}
                  {soldOut && <Badge icon="x" tone="red" label={t.sh_outOfStock} />}
                </Box>
                <Box row wrap gap={8}>
                  {!soldOut && (
                    <Stepper
                      value={qty}
                      min={1}
                      max={listing.available}
                      onChange={(value) =>
                        update(
                          lines.map((line) =>
                            line.listingId === listingId ? { ...line, qty: value } : line,
                          ),
                        )
                      }
                    />
                  )}
                  <Button
                    variant="neutral"
                    compact
                    icon="trash"
                    label={t.remove}
                    onPress={() => update(lines.filter((line) => line.listingId !== listingId))}
                  />
                </Box>
              </Box>
            </View>
          ))}
        </View>
        <KeyValues
          valueEnd
          rows={[
            [t.sh_subtotal, cart.subtotalLabel],
            [t.sh_delivery, t.sh_atCheckout],
          ]}
        />
        <HelpText icon="box">{t.sh_physicalNote}</HelpText>
      </Body>
      <ActionBar>
        <Button
          grow
          disabled={cart.hasSoldOut}
          label={`${t.sh_checkout} · ${cart.subtotalLabel}`}
          onPress={() => router.push({ pathname: '/checkout', params: { cart: cartParam } })}
        />
      </ActionBar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  line: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.n100,
  },
});
