import { router } from 'expo-router';

import { Box } from '@/components/box';
import { Button, IconButton } from '@/components/button';
import { Avatar, EmptyState, IconTile } from '@/components/display';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { List, Overline, Row } from '@/components/section';
import { Span, Text } from '@/components/text';
import { type Notification, notifications } from '@/fixtures/notifications';
import { users } from '@/fixtures/people';
import { useI18n } from '@/i18n';
import { goBack, useVariant } from '@/lib/navigation';
import { colors } from '@/theme/tokens';

export default function NotificationsScreen() {
  const { t } = useI18n();
  const empty = useVariant() === 'empty';
  return (
    <Screen>
      <Header
        border
        title={t.notifications}
        onBack={() => goBack('/home')}
        right={
          <IconButton
            icon="gear"
            label={t.notifSettings}
            onPress={() => router.push('/settings/notifications')}
          />
        }
      />
      {empty ? (
        <Body>
          <EmptyState pt={72} icon="bell" title={t.caughtUp} body={t.caughtUpSub} />
        </Body>
      ) : (
        <Body pb={16}>
          <Box
            row
            justify="space-between"
            pt={12}
            pb={4}
            style={{ paddingStart: 20, paddingEnd: 12 }}>
            <Text variant="overline" color="n600" accessibilityRole="header">
              {t.new}
            </Text>
            <Button variant="tertiary" compact label={t.markAllRead} />
          </Box>
          <List>
            {notifications
              .filter((item) => item.isNew)
              .map((item) => (
                <NotificationRow key={item.id} item={item} />
              ))}
          </List>
          <Overline>{t.earlier}</Overline>
          <List>
            {notifications
              .filter((item) => !item.isNew)
              .map((item) => (
                <NotificationRow key={item.id} item={item} />
              ))}
          </List>
          <BottomInset />
        </Body>
      )}
    </Screen>
  );
}

function NotificationRow({ item }: { item: Notification }) {
  const { t, loc, ago } = useI18n();
  const user = item.userId ? users[item.userId] : undefined;
  return (
    <Row
      top
      onPress={() => router.push(item.href)}
      style={item.isNew && { backgroundColor: colors.unreadRow }}>
      {user ? (
        <Avatar initials={user.initials} color={user.color} />
      ) : (
        <IconTile round size={36} icon={item.icon} tone={item.tone} />
      )}
      <Box fill gap={4}>
        <Text>
          {user && <Span>{user.name}</Span>}
          {`${user ? ' ' : ''}${loc(item.text)} `}
          <Span>{item.subject}</Span>
          {loc(item.tail)}
        </Text>
        {item.detail && (
          <Text variant="cap" color="n600" dir="auto" lines={2}>
            {item.detail}
          </Text>
        )}
        <Text variant="cap" color="n600">
          {ago(item.ago)}
        </Text>
      </Box>
      {item.isNew && (
        <Box
          style={{
            width: 10,
            height: 10,
            borderRadius: 5,
            marginTop: 6,
            backgroundColor: colors.unread,
          }}
          accessible
          accessibilityLabel={t.unread}
        />
      )}
    </Row>
  );
}
