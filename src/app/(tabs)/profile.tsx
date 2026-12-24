import { type Href, router } from 'expo-router';

import { BookLine } from '@/components/book-rows';
import { Box } from '@/components/box';
import { Button, IconButton } from '@/components/button';
import { Chip, ChipGroup } from '@/components/controls';
import { Alert, Avatar, Badge, Card, IconTile, Progress, Stat } from '@/components/display';
import { HighlightCard, openHighlight } from '@/components/highlight-card';
import { ChevronEnd, Stars } from '@/components/icon';
import { Body, Header, Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { Text } from '@/components/text';
import { useRouteToast } from '@/components/toast';
import { clubOrder } from '@/fixtures/clubs';
import { highlights } from '@/fixtures/highlights';
import { unreadCount } from '@/fixtures/notifications';
import { me } from '@/fixtures/people';
import { reviews } from '@/fixtures/reviews';
import { buyerOrders } from '@/fixtures/shops';
import { num, useI18n } from '@/i18n';
import { bookView, genreLabel, libraryIds } from '@/lib/books';
import { clubView } from '@/lib/clubs';
import { goalView } from '@/lib/goal';
import { goBack } from '@/lib/navigation';
import { PROFILE_REVIEWS, READ_BEFORE_MYREADS } from '@/lib/profile';

export default function ProfileScreen() {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  useRouteToast();
  const goal = goalView(i18n);
  const review = reviews.find((item) => item.userId === me.id) ?? reviews[0];
  const highlight = highlights.find((item) => item.visibility === 'pub') ?? highlights[0];
  const stats: { label: string; value: number; href: Href }[] = [
    {
      label: t.readN,
      value: libraryIds('read').length + READ_BEFORE_MYREADS,
      href: { pathname: '/library', params: { view: 'books', shelf: 'read' } },
    },
    {
      label: t.reviewsN,
      value: PROFILE_REVIEWS,
      href: { pathname: '/library', params: { view: 'books', shelf: 'read' } },
    },
    {
      label: t.highlightsN,
      value: highlights.length,
      href: { pathname: '/library', params: { view: 'highlights', book: '' } },
    },
    {
      label: t.clubsN,
      value: clubOrder.filter((id) => clubView(id, i18n).isMember).length,
      href: { pathname: '/clubs', params: { view: 'mine' } },
    },
  ];
  return (
    <Screen>
      <Header
        title={t.profile}
        onBack={() => goBack('/home')}
        right={
          <>
            <IconButton
              icon="bell"
              badge={unreadCount}
              label={fmt(t.notifAria, { n: unreadCount })}
              onPress={() => router.push('/notifications')}
            />
            <IconButton icon="gear" label={t.settings} onPress={() => router.push('/settings')} />
          </>
        }
      />
      <Body pb={24}>
        <Box align="center" gap={8} px={20} pt={4}>
          <Avatar initials={me.initials} color={me.color} size={80} />
          <Text variant="h2" center>
            {me.name}
          </Text>
          <Text color="n600" center>{`@${me.handle}`}</Text>
          <Text center>{me.bio}</Text>
          <Badge icon="globe" tone="indigo" label={t.publicProfile} />
        </Box>
        <Box row gap={8} px={20} pt={12}>
          {stats.map((item) => (
            <Stat
              key={item.label}
              label={item.label}
              value={num(item.value)}
              onPress={() => router.navigate(item.href)}
            />
          ))}
        </Box>
        <Box row wrap gap={12} px={20} pt={8}>
          <Button
            variant="secondary"
            compact
            grow
            icon="edit"
            label={t.editProfile}
            onPress={() => router.push('/edit-profile')}
          />
          <Button
            variant="secondary"
            compact
            grow
            icon="eye"
            label={t.viewAsOthers}
            onPress={() => router.push({ pathname: '/user/[id]', params: { id: 'me' } })}
          />
        </Box>
        <Box gap={16} px={20} pt={12}>
          <Card row gap={12} onPress={() => router.push('/orders')}>
            <IconTile icon="box" />
            <Box fill gap={4}>
              <Text weight="600">{t.sh_myOrders}</Text>
              <Text variant="cap" color="n600">
                {fmt(t.sh_ordersSum, { n: i18n.count(buyerOrders.length, 'orders') })}
              </Text>
            </Box>
            <ChevronEnd />
          </Card>
          <Card
            tone="soft"
            row
            gap={12}
            onPress={() => router.navigate({ pathname: '/library', params: { view: 'stats' } })}>
            <IconTile icon="target" tone="orange" />
            <Box fill gap={6}>
              <Box row wrap justify="space-between">
                <Text weight="600">{goal.title}</Text>
                <Text variant="cap" weight="600">
                  {goal.line}
                </Text>
              </Box>
              <Progress percent={goal.percent} />
            </Box>
          </Card>
        </Box>
        <Section title={t.favGenres}>
          <Box px={20}>
            <ChipGroup>
              {(['lit', 'cls'] as const).map((id) => (
                <Chip key={id} compact label={genreLabel(id, i18n)} />
              ))}
            </ChipGroup>
          </Box>
        </Section>
        <Section title={t.recentReview}>
          <Box px={20}>
            <Card
              onPress={() => router.push({ pathname: '/review/[id]', params: { id: review.id } })}>
              <BookLine book={bookView(review.bookId, i18n)} sub={<Stars value={review.stars} />} />
              <Text dir="auto" lines={2}>
                {review.text}
              </Text>
            </Card>
          </Box>
        </Section>
        <Section title={t.publicHighlights}>
          <Box px={20} gap={16}>
            <HighlightCard highlight={highlight} onPress={() => openHighlight(highlight.id)} />
            <Alert tone="info" icon="shield" text={t.privacyFoot} />
          </Box>
        </Section>
      </Body>
    </Screen>
  );
}
