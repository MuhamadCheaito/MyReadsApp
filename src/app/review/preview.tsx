import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { BookLine } from '@/components/book-rows';
import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { Alert, Avatar, Card } from '@/components/display';
import { Stars } from '@/components/icon';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { SpoilerCover } from '@/components/spoiler';
import { Text } from '@/components/text';
import { reviewDraft } from '@/fixtures/forms';
import { me } from '@/fixtures/people';
import { useI18n } from '@/i18n';
import { bookView } from '@/lib/books';
import { DESIGN_TODAY } from '@/lib/dates';
import { goBack } from '@/lib/navigation';

type PreviewParams = {
  book?: string;
  stars?: string;
  text?: string;
  spoiler?: string;
  edit?: string;
};

export default function ReviewPreviewScreen() {
  const i18n = useI18n();
  const { t, date } = i18n;
  const {
    book: bookId = 'b10',
    stars = String(reviewDraft.stars),
    text = reviewDraft.text,
    spoiler,
    edit,
  } = useLocalSearchParams<PreviewParams>();
  const [shown, setShown] = useState(!spoiler);
  const back = () => goBack({ pathname: '/review/write', params: { book: bookId } });
  return (
    <Screen>
      <Header border title={t.previewT} onBack={back} />
      <Body px={20} pt={16} pb={24} gap={16}>
        <Alert tone="info" icon="eye" text={t.previewNote} />
        <Box row>
          <BookLine strong book={bookView(bookId, i18n)} />
        </Box>
        <Card>
          <Box row gap={8}>
            <Avatar initials={me.initials} color={me.color} size={28} />
            <Box fill>
              <Text weight="600">{me.name}</Text>
              <Text variant="cap" color="n600">
                {date(DESIGN_TODAY)}
              </Text>
            </Box>
            <Stars value={Number(stars)} />
          </Box>
          {!shown && <SpoilerCover label={t.spoilerHidden} onShow={() => setShown(true)} />}
          {shown && !!text && <Text dir="auto">{text}</Text>}
        </Card>
      </Body>
      <ActionBar>
        <Button variant="secondary" grow icon="edit" label={t.edit} onPress={back} />
        <Button
          grow
          label={edit ? t.saveChanges : t.postReview}
          onPress={() =>
            router.dismissTo({
              pathname: '/review/[id]',
              params: { id: 'r4', toast: 'reviewPosted' },
            })
          }
        />
      </ActionBar>
    </Screen>
  );
}
