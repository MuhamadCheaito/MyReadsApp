import { router } from 'expo-router';
import { useState } from 'react';

import { me, users } from '@/fixtures/people';
import { reviewComments } from '@/fixtures/reviews';
import { num, useI18n } from '@/i18n';
import type { Review } from '@/types';

import { Box } from './box';
import { Button, IconButton, Tap } from './button';
import { Avatar, Badge, Card } from './display';
import { Icon, Stars } from './icon';
import { colors } from '@/theme/tokens';
import { SpoilerCover } from './spoiler';
import { Text } from './text';

export const openUser = (id: string) =>
  id === me.id ? router.push('/profile') : router.push({ pathname: '/user/[id]', params: { id } });
const openReview = (id: string) => router.push({ pathname: '/review/[id]', params: { id } });

export function ReviewCard({ review, onReport }: { review: Review; onReport: () => void }) {
  const { t, fmt, date } = useI18n();
  const [shown, setShown] = useState(!review.spoiler);
  const [liked, setLiked] = useState(false);
  const user = users[review.userId];
  return (
    <Card>
      <Box row gap={8}>
        <Avatar initials={user.initials} color={user.color} size={28} />
        <Box fill>
          <Tap onPress={() => openUser(user.id)}>
            <Text weight="600" dir="auto" style={{ textAlign: 'start' }}>
              {user.name}
            </Text>
          </Tap>
          <Text variant="cap" color="n600">
            {date(review.date)}
          </Text>
        </Box>
        <Stars value={review.stars} label={fmt(t.rateAria, { r: review.stars })} />
      </Box>
      {shown ? (
        <Text dir="auto" lines={3}>
          {review.text}
        </Text>
      ) : (
        <SpoilerCover label={t.spoilerHidden} onShow={() => setShown(true)} />
      )}
      <Box row gap={4}>
        <LikeButton count={review.likes} liked={liked} onPress={() => setLiked(!liked)} />
        <Button
          variant="neutral"
          compact
          icon="msg"
          iconSize={20}
          label={num(reviewComments[review.id]?.length ?? 0)}
          accessibilityLabel={fmt(t.comments, { n: reviewComments[review.id]?.length ?? 0 })}
          onPress={() => openReview(review.id)}
        />
        <Box fill />
        <IconButton icon="more" size={20} label={t.more} onPress={onReport} />
      </Box>
    </Card>
  );
}

export function LikeButton({
  count,
  liked,
  onPress,
}: {
  count: number;
  liked: boolean;
  onPress: () => void;
}) {
  const { t } = useI18n();
  return (
    <Button
      variant="neutral"
      compact
      leading={<HeartIcon liked={liked} />}
      label={num(count + (liked ? 1 : 0))}
      accessibilityLabel={`${liked ? t.liked : t.like}, ${num(count)}`}
      onPress={onPress}
    />
  );
}

const HeartIcon = ({ liked }: { liked: boolean }) => (
  <Icon
    name="heart"
    size={20}
    color={liked ? 'red600' : 'n700'}
    fill={liked ? colors.red600 : undefined}
  />
);

/** The reader's own review as it appears on a book page. */
export function OwnReviewCard({ review }: { review: Review }) {
  const { t, fmt, date } = useI18n();
  return (
    <Card tone="lilac">
      <Box row gap={8}>
        <Avatar initials={me.initials} color={me.color} size={28} />
        <Box fill>
          <Text weight="600">{me.name}</Text>
          <Text variant="cap" color="n600">
            {date(review.date)}
          </Text>
        </Box>
        <Badge label={t.you} tone="orange" />
      </Box>
      <Stars value={review.stars} label={fmt(t.rateAria, { r: review.stars })} />
      <Text dir="auto" lines={3}>
        {review.text}
      </Text>
      <Box row gap={8}>
        <Button
          variant="secondary"
          compact
          label={fmt(t.comments, { n: reviewComments[review.id]?.length ?? 0 })}
          onPress={() => openReview(review.id)}
        />
        <Button
          variant="tertiary"
          compact
          icon="edit"
          iconSize={16}
          label={t.edit}
          onPress={() =>
            router.push({ pathname: '/review/write', params: { book: review.bookId, edit: '1' } })
          }
        />
      </Box>
    </Card>
  );
}
