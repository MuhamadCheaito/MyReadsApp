import { router } from 'expo-router';

import { books } from '@/fixtures/books';
import { useI18n } from '@/i18n';
import { autoDirection } from '@/lib/text-direction';
import type { Highlight } from '@/types';

import { Box } from './box';
import { Badge, Card } from './display';
import { Icon, QuoteMark } from './icon';
import { Text } from './text';

export function HighlightCard({
  highlight,
  detailed,
  onPress,
}: {
  highlight: Highlight;
  detailed?: boolean;
  onPress?: () => void;
}) {
  const { t, date } = useI18n();
  const dir = autoDirection(highlight.quote);
  const isPublic = highlight.visibility === 'pub';
  const source = [books[highlight.bookId].title, highlight.location].filter(Boolean).join(' · ');
  return (
    <Card onPress={onPress} accessibilityLabel={highlight.quote}>
      <QuoteMark mirrored={dir === 'rtl'} />
      <Text variant="quote" dir={dir} lines={3}>
        {highlight.quote}
      </Text>
      <Text variant="cap" color="n600" dir="auto" lines={1}>
        {source}
      </Text>
      {detailed && !!highlight.note && (
        <Box row gap={6} align="flex-start">
          <Icon name="lock" size={16} color="n600" />
          <Text
            variant="cap"
            color="n600"
            dir="auto"
            lines={2}
            style={{ flex: 1, textAlign: 'start' }}>
            {highlight.note}
          </Text>
        </Box>
      )}
      {detailed && (
        <Box row gap={8}>
          <Badge
            label={isPublic ? t.public : t.private}
            icon={isPublic ? 'globe' : 'lock'}
            tone={isPublic ? 'indigo' : 'neutral'}
          />
          <Text variant="cap" color="n600">
            {date(highlight.date)}
          </Text>
        </Box>
      )}
    </Card>
  );
}

export const openHighlight = (id: string) =>
  router.push({ pathname: '/highlight/[id]', params: { id } });
