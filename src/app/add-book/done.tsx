import { router } from 'expo-router';

import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { BookCover } from '@/components/book-cover';
import { Alert, Badge, Card, EmptyState } from '@/components/display';
import { ActionBar, Body, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { submittedCover } from '@/fixtures/books';
import { bookSubmission } from '@/fixtures/forms';
import { useI18n } from '@/i18n';

export default function BookSubmittedScreen() {
  const { t } = useI18n();
  return (
    <Screen>
      <Body pb={24}>
        <EmptyState pt={48} icon="checkCircle" tone="green" title={t.doneTitle} body={t.doneSub} />
        <Box px={20} gap={12}>
          <Card row gap={12} style={{ alignItems: 'flex-start' }}>
            <BookCover
              book={{
                title: bookSubmission.title,
                author: bookSubmission.author,
                cover: submittedCover,
                rtl: true,
              }}
            />
            <Box fill gap={4}>
              <Text variant="h3" dir="rtl">
                {bookSubmission.title}
              </Text>
              <Text color="n600" dir="rtl">
                {bookSubmission.author}
              </Text>
              <Text variant="cap" color="n600">
                {t.arabic}
              </Text>
              <Badge self="flex-start" icon="clock" tone="amber" label={t.pendingReview} />
            </Box>
          </Card>
          <Alert tone="success" icon="bookmark" text={t.addedWant} />
        </Box>
      </Body>
      <ActionBar>
        <Button
          variant="secondary"
          grow
          label={t.backToSearch}
          onPress={() => router.dismissTo('/search')}
        />
        <Button
          grow
          label={t.goLibrary}
          onPress={() =>
            router.dismissTo({ pathname: '/library', params: { view: 'books', shelf: 'want' } })
          }
        />
      </ActionBar>
    </Screen>
  );
}
