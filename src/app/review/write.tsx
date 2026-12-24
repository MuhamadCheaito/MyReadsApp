import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { BookLine } from '@/components/book-rows';
import { Box } from '@/components/box';
import { Button, Tap } from '@/components/button';
import { SwitchRow } from '@/components/controls';
import { Alert } from '@/components/display';
import { Field, HelpText, TextArea } from '@/components/fields';
import { Star } from '@/components/icon';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { reviewDraft } from '@/fixtures/forms';
import { me } from '@/fixtures/people';
import { reviews } from '@/fixtures/reviews';
import { num, useI18n } from '@/i18n';
import { bookView } from '@/lib/books';
import { goBack, useVariant } from '@/lib/navigation';

export default function WriteReviewScreen() {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const { book: bookId = 'b10', edit } = useLocalSearchParams<{ book?: string; edit?: string }>();
  const variant = useVariant();
  const existing = edit
    ? reviews.find((review) => review.userId === me.id && review.bookId === bookId)
    : undefined;
  const filled = variant === 'filled';
  const [stars, setStars] = useState(existing?.stars ?? (filled ? reviewDraft.stars : 0));
  const [text, setText] = useState(existing?.text ?? (filled ? reviewDraft.text : ''));
  const [spoiler, setSpoiler] = useState(existing?.spoiler ?? filled);
  const [missing, setMissing] = useState(variant === 'error');
  const words = [t.rw0, t.rw1, t.rw2, t.rw3, t.rw4, t.rw5];

  const withRating = (next: () => void) => () => (stars ? next() : setMissing(true));
  const preview = withRating(() =>
    router.push({
      pathname: '/review/preview',
      params: {
        book: bookId,
        stars: String(stars),
        text,
        spoiler: spoiler ? '1' : undefined,
        edit,
      },
    }),
  );
  const post = withRating(() =>
    router.dismissTo({
      pathname: '/review/[id]',
      params: { id: 'r4', toast: existing ? 'reviewUpdated' : 'reviewPosted' },
    }),
  );

  return (
    <Screen>
      <Header
        border
        close
        title={existing ? t.editReview : t.writeReviewT}
        onBack={() => goBack({ pathname: '/book/[id]', params: { id: bookId } })}
        right={<Button variant="tertiary" compact label={t.preview} onPress={preview} />}
      />
      <Body px={20} pt={16} pb={24} gap={20}>
        <Box row>
          <BookLine strong book={bookView(bookId, i18n)} />
        </Box>
        <Box align="center" gap={8}>
          <Text variant="label">{t.yourRating}</Text>
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 4 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Tap
                key={n}
                accessibilityRole="radio"
                accessibilityLabel={n === 1 ? t.star1 : fmt(t.starN, { n })}
                accessibilityState={{ selected: n === stars }}
                onPress={() => {
                  setStars(n);
                  setMissing(false);
                }}
                style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
                <Star filled={n <= stars} size={36} />
              </Tap>
            ))}
          </View>
          <Text weight="600" center>
            {words[stars]}
          </Text>
          {missing && (
            <HelpText icon="alert" tone="error">
              {t.eRating}
            </HelpText>
          )}
        </Box>
        <Field label={t.yourReview} optional>
          <TextArea
            rows={6}
            defaultValue={text}
            onChangeText={setText}
            placeholder={t.revPh}
            maxLength={5000}
            count={`${num(text.length)} / 5,000`}
          />
        </Field>
        <SwitchRow
          strong
          title={t.containsSpoilers}
          subtitle={t.spoilersHelp}
          on={spoiler}
          onPress={() => setSpoiler(!spoiler)}
        />
        <Alert tone="info" icon="globe" text={t.reviewPublic} />
      </Body>
      <ActionBar>
        <Button variant="secondary" grow label={t.preview} onPress={preview} />
        <Button grow label={existing ? t.saveChanges : t.postReview} onPress={post} />
      </ActionBar>
    </Screen>
  );
}
