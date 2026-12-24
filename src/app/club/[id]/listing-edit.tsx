import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { BookCard } from '@/components/book-rows';
import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { Chip, ChipGroup, OptionCard, Segmented, Stepper } from '@/components/controls';
import { Alert } from '@/components/display';
import { Field, Input } from '@/components/fields';
import { Icon } from '@/components/icon';
import { Overlay, useOverlay } from '@/components/overlay';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { PickBookSheet } from '@/components/sheets/pick-book-sheet';
import { Text } from '@/components/text';
import { UploadTile } from '@/components/upload-tile';
import { listings } from '@/fixtures/shops';
import { useI18n } from '@/i18n';
import { bookView } from '@/lib/books';
import { goBack, useVariant } from '@/lib/navigation';
import type { Lang, Listing, ListingCondition, ListingFormat, ListingStatus } from '@/types';

/** Edits a shop listing, or creates one when the route has no `listing`. */
export default function EditListingScreen() {
  const i18n = useI18n();
  const { t, fmt, count } = i18n;
  const { id, listing: listingId } = useLocalSearchParams<{ id: string; listing?: string }>();
  const invalid = useVariant() === 'error';
  const listing: Listing | undefined = listingId ? listings[listingId] : undefined;
  const [bookId, setBookId] = useState(listing?.bookId ?? 'b10');
  const [language, setLanguage] = useState<Lang>(listing?.lang ?? 'en');
  const [format, setFormat] = useState<ListingFormat>(listing?.format ?? 'pb');
  const [condition, setCondition] = useState<ListingCondition>(listing?.condition ?? 'new');
  const [stock, setStock] = useState(listing?.stock ?? 1);
  const [status, setStatus] = useState<ListingStatus>(listing?.status ?? 'draft');
  const { overlay, open, close } = useOverlay<'pickBook'>();
  const book = bookView(bookId, i18n);
  const back = () => goBack({ pathname: '/club/[id]/listings', params: { id } });
  return (
    <Screen>
      <Header border close title={listing ? t.sh_editListing : t.sh_newListing} onBack={back} />
      <Body px={20} pt={16} pb={24} gap={16}>
        {invalid && (
          <Alert tone="error" icon="alert" text={fmt(t.eFix, { n: count(1, 'fields') })} />
        )}
        <Field label={t.sh_catalogBook} help={t.sh_catalogHelp}>
          <BookCard
            book={book}
            action={t.change}
            onPress={() => open('pickBook')}
            sub={
              <Box row gap={4}>
                <Icon name="link" size={16} color="n600" />
                <Text variant="cap" color="n600" style={{ flexShrink: 1 }}>
                  {t.sh_linkedCatalog}
                </Text>
              </Box>
            }
          />
        </Field>
        <Field label={t.edition}>
          <Input
            defaultValue={listing ? i18n.loc(listing.edition) : ''}
            placeholder={t.sh_editionPh}
          />
        </Field>
        <Field label={t.language}>
          <ChipGroup>
            {(['ar', 'en'] as const).map((value) => (
              <Chip
                key={value}
                check
                label={i18n.langName(value)}
                selected={language === value}
                onPress={() => setLanguage(value)}
              />
            ))}
          </ChipGroup>
        </Field>
        <Field label={t.sh_format}>
          <Segmented
            options={[
              { value: 'pb', label: t.sh_fmt_pb },
              { value: 'hb', label: t.sh_fmt_hb },
            ]}
            value={format}
            onChange={setFormat}
          />
        </Field>
        <Field label={t.sh_condition}>
          <ChipGroup>
            {(['new', 'likenew', 'good', 'fair'] as const).map((value) => (
              <Chip
                key={value}
                check
                label={t[`sh_cond_${value}`]}
                selected={condition === value}
                onPress={() => setCondition(value)}
              />
            ))}
          </ChipGroup>
        </Field>
        <Box row wrap gap={12} align="flex-start">
          <Field
            label={t.sh_price}
            error={invalid && t.ePrice}
            style={{ flexGrow: 1, flexShrink: 1, flexBasis: 140 }}>
            <Input
              ltr
              prefix="US$"
              keyboardType="decimal-pad"
              invalid={invalid}
              defaultValue={invalid || !listing ? '' : String(listing.price)}
            />
          </Field>
          <Field label={t.sh_quantity} style={{ flexGrow: 1, flexShrink: 1, flexBasis: 140 }}>
            <Stepper value={stock} onChange={setStock} />
          </Field>
        </Box>
        <Field label={t.sh_photos} help={t.sh_photosHelp}>
          <Box row gap={8}>
            <View
              accessible
              accessibilityLabel={t.sh_photoFront}
              style={{ width: 88, height: 88, borderRadius: 10, backgroundColor: book.cover.bg }}
            />
            <View
              accessible
              accessibilityLabel={t.sh_photoBack}
              style={{ width: 88, height: 88, borderRadius: 10, backgroundColor: '#E5E0D8' }}
            />
            <UploadTile icon="camera" label={t.add} />
          </Box>
        </Field>
        <Field label={t.sh_listingStatus}>
          <Box gap={8}>
            {(['draft', 'pub', 'unavail', 'arch'] as const).map((value) => (
              <OptionCard
                key={value}
                titleSmall
                title={t[`sh_st_${value}`]}
                subtitle={t[`sh_st_${value}D`]}
                selected={status === value}
                onPress={() => setStatus(value)}
              />
            ))}
          </Box>
        </Field>
      </Body>
      <ActionBar>
        <Button grow label={t.save} onPress={back} />
      </ActionBar>
      <Overlay visible={!!overlay} onClose={close}>
        <PickBookSheet selectedId={bookId} onPick={setBookId} onClose={close} />
      </Overlay>
    </Screen>
  );
}
