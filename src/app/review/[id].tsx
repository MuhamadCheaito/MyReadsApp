import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { BookCard, openBook } from '@/components/book-rows';
import { Box } from '@/components/box';
import { Button, IconButton, Tap } from '@/components/button';
import { Composer } from '@/components/composer';
import { Avatar, Badge } from '@/components/display';
import { Stars } from '@/components/icon';
import { Dialog, Overlay, Sheet, SheetAction, useOverlay } from '@/components/overlay';
import { LikeButton, openUser } from '@/components/review-card';
import { Body, Header, Screen } from '@/components/screen';
import { Divider } from '@/components/section';
import { ReportSheet } from '@/components/sheets/report-sheet';
import { SpoilerCover } from '@/components/spoiler';
import { Text } from '@/components/text';
import { useRouteToast } from '@/components/toast';
import { me, users } from '@/fixtures/people';
import { reviewComments, reviews } from '@/fixtures/reviews';
import { useI18n } from '@/i18n';
import { bookView } from '@/lib/books';
import { goBack } from '@/lib/navigation';

export default function ReviewScreen() {
  const i18n = useI18n();
  const { t, fmt, date, ago } = i18n;
  const { id } = useLocalSearchParams<{ id: string }>();
  const review = reviews.find((item) => item.id === id) ?? reviews[0];
  const book = bookView(review.bookId, i18n);
  const user = users[review.userId];
  const mine = user.id === me.id;
  const comments = reviewComments[review.id] ?? [];
  const [shown, setShown] = useState(!review.spoiler);
  const [liked, setLiked] = useState(false);
  const { overlay, open, close } = useOverlay<'options' | 'report' | 'delete'>();
  useRouteToast();
  const toBook = { pathname: '/book/[id]', params: { id: book.id } } as const;

  return (
    <Screen>
      <Header
        border
        title={t.review}
        onBack={() => goBack(toBook)}
        right={
          <IconButton
            icon="more"
            label={t.more}
            onPress={() => open(mine ? 'options' : 'report')}
          />
        }
      />
      <Body pb={16}>
        <Box px={20} pt={12} pb={8} gap={12}>
          <BookCard book={book} onPress={() => openBook(book.id)} />
          <Box row gap={8}>
            <Avatar initials={user.initials} color={user.color} />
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
            {mine && <Badge label={t.you} tone="orange" />}
          </Box>
          <Box row>
            <Stars value={review.stars} size={18} label={fmt(t.rateAria, { r: review.stars })} />
          </Box>
          {shown ? (
            <Text variant="t1" dir="auto">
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
              label={String(comments.length)}
            />
          </Box>
        </Box>
        <Divider />
        <Text
          variant="h3"
          accessibilityRole="header"
          style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 }}>
          {fmt(t.comments, { n: comments.length })}
        </Text>
        {comments.map((comment) => {
          const author = users[comment.userId];
          return (
            <Box key={comment.text} row gap={12} px={20} py={10} align="flex-start">
              <Avatar initials={author.initials} color={author.color} size={28} />
              <Box fill gap={4}>
                <Box row gap={8}>
                  <Text weight="600" style={{ flexShrink: 1 }}>
                    {author.name}
                  </Text>
                  <Text variant="cap" color="n600">
                    {ago(comment.ago)}
                  </Text>
                </Box>
                <Text dir="auto">{comment.text}</Text>
              </Box>
              <IconButton icon="more" size={20} label={t.more} onPress={() => open('report')} />
            </Box>
          );
        })}
      </Body>
      <Composer placeholder={t.addComment} />

      <Overlay visible={!!overlay} onClose={close}>
        {overlay === 'options' && (
          <Sheet>
            <SheetAction
              icon="edit"
              label={t.editReview}
              onPress={() => {
                close();
                router.push({ pathname: '/review/write', params: { book: book.id, edit: '1' } });
              }}
            />
            <SheetAction
              danger
              icon="trash"
              label={t.deleteReview}
              onPress={() => open('delete')}
            />
          </Sheet>
        )}
        {overlay === 'report' && <ReportSheet onClose={close} />}
        {overlay === 'delete' && (
          <Dialog
            title={t.delRevT}
            body={fmt(t.delRevB, { b: book.title })}
            confirmLabel={t.delete}
            onCancel={close}
            onConfirm={() => {
              close();
              router.dismissTo(toBook);
            }}
          />
        )}
      </Overlay>
    </Screen>
  );
}
