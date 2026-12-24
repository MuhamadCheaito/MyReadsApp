import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Box } from '@/components/box';
import { Button, IconButton } from '@/components/button';
import { Composer } from '@/components/composer';
import { Avatar, Badge } from '@/components/display';
import { HelpText } from '@/components/fields';
import { Overlay, useOverlay } from '@/components/overlay';
import { LikeButton } from '@/components/review-card';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { Divider } from '@/components/section';
import { ReportSheet } from '@/components/sheets/report-sheet';
import { SpoilerCover } from '@/components/spoiler';
import { Text } from '@/components/text';
import { replies, threads } from '@/fixtures/clubs';
import { replyDraft } from '@/fixtures/forms';
import { users } from '@/fixtures/people';
import { useI18n } from '@/i18n';
import { clubView } from '@/lib/clubs';
import { goBack, useVariant } from '@/lib/navigation';
import { colors } from '@/theme/tokens';
import type { Reply } from '@/types';

export default function ThreadScreen() {
  const i18n = useI18n();
  const { t, fmt, count, ago, loc } = i18n;
  const { id, spoiler } = useLocalSearchParams<{ id: string; spoiler?: string }>();
  const typing = useVariant() === 'typing';
  const thread = threads.find((item) => item.id === id) ?? threads[1];
  const club = clubView(thread.clubId, i18n);
  const author = users[thread.userId];
  const threadReplies = replies[thread.id] ?? [];
  const [shown, setShown] = useState(!thread.spoiler);
  const [liked, setLiked] = useState(false);
  const [replyTo, setReplyTo] = useState('');
  const [asSpoiler, setAsSpoiler] = useState(!!spoiler);
  const { overlay, open, close } = useOverlay<'report'>();
  const toClub = { pathname: '/club/[id]', params: { id: club.id } } as const;

  return (
    <Screen>
      <Header
        border
        title={club.name}
        titleDir="auto"
        onBack={() => goBack(toClub)}
        right={<IconButton icon="more" label={t.more} onPress={() => open('report')} />}
      />
      <Body pb={16}>
        <Box px={20} pt={12} pb={16} gap={12}>
          {thread.spoiler && (
            <Badge self="flex-start" icon="eyeOff" tone="amber" label={loc(thread.spoiler)} />
          )}
          <Text variant="h2" dir="auto" accessibilityRole="header">
            {thread.title}
          </Text>
          <Box row gap={8}>
            <Avatar initials={author.initials} color={author.color} size={28} />
            <Text weight="600">{author.name}</Text>
            <Text variant="cap" color="n600">{`· ${ago(thread.ago)}`}</Text>
          </Box>
          {shown ? (
            <Text variant="t1" dir="auto">
              {thread.body}
            </Text>
          ) : (
            <SpoilerCover
              label={thread.spoiler ? loc(thread.spoiler) : ''}
              onShow={() => setShown(true)}
            />
          )}
          <Box row>
            <LikeButton count={thread.likes} liked={liked} onPress={() => setLiked(!liked)} />
          </Box>
        </Box>
        <Divider />
        <Text
          variant="h3"
          accessibilityRole="header"
          style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 }}>
          {count(threadReplies.length, 'replies')}
        </Text>
        {threadReplies.map((reply) => (
          <ReplyRow
            key={reply.id}
            reply={reply}
            isOwner={reply.userId === club.ownerId}
            onReply={() => setReplyTo(users[reply.userId].name)}
            onReport={() => open('report')}
          />
        ))}
      </Body>
      {club.isMember ? (
        <Composer
          placeholder={t.replyPh}
          defaultValue={typing ? replyDraft : ''}
          leading={
            <IconButton
              icon="eyeOff"
              label={t.markSpoiler}
              color={asSpoiler ? 'amber800' : 'n700'}
              onPress={() => setAsSpoiler(!asSpoiler)}
              style={asSpoiler && { backgroundColor: colors.amber50 }}
            />
          }
          above={
            !!replyTo && (
              <Box row gap={8} pt={6} style={{ paddingStart: 16, paddingEnd: 12 }}>
                <Text variant="cap" color="n600" style={{ flex: 1 }}>
                  {fmt(t.replyingTo, { u: replyTo })}
                </Text>
                <IconButton icon="x" size={16} label={t.cancel} onPress={() => setReplyTo('')} />
              </Box>
            )
          }
          below={
            asSpoiler && (
              <HelpText
                icon="eyeOff"
                tone="warn"
                style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
                {t.spoilerOn}
              </HelpText>
            )
          }
        />
      ) : (
        <ActionBar style={{ alignItems: 'center' }}>
          <Text variant="cap" color="n600" style={{ flex: 1 }}>
            {t.joinToReply}
          </Text>
          <Button
            compact
            label={club.isPrivate ? t.requestJoin : t.join}
            onPress={() =>
              router.push({
                ...toClub,
                params: { id: club.id, sheet: club.isPrivate ? 'request' : undefined },
              })
            }
          />
        </ActionBar>
      )}
      <Overlay visible={!!overlay} onClose={close}>
        <ReportSheet onClose={close} />
      </Overlay>
    </Screen>
  );
}

function ReplyRow({
  reply,
  isOwner,
  onReply,
  onReport,
}: {
  reply: Reply;
  isOwner: boolean;
  onReply: () => void;
  onReport: () => void;
}) {
  const { t, ago } = useI18n();
  const user = users[reply.userId];
  const [shown, setShown] = useState(!reply.spoiler);
  const [liked, setLiked] = useState(false);
  return (
    <Box py={10} style={{ paddingStart: reply.parentId ? 44 : 20, paddingEnd: 20 }}>
      <Box row gap={8}>
        <Avatar initials={user.initials} color={user.color} size={28} />
        <Text weight="600" lines={1} style={{ flexShrink: 1 }}>
          {user.name}
        </Text>
        {isOwner && <Badge label={t.owner} tone="orange" />}
        <Text variant="cap" color="n600">
          {ago(reply.ago)}
        </Text>
        <Box fill />
        <IconButton icon="more" size={20} label={t.more} onPress={onReport} />
      </Box>
      <Box gap={4} style={{ paddingStart: 36 }}>
        {shown ? (
          <Text dir="auto">{reply.text}</Text>
        ) : (
          <SpoilerCover small label={t.spoilerReply} onShow={() => setShown(true)} />
        )}
        <Box row gap={4}>
          <LikeButton count={reply.likes} liked={liked} onPress={() => setLiked(!liked)} />
          <Button variant="neutral" compact label={t.reply} onPress={onReply} />
        </Box>
      </Box>
    </Box>
  );
}
