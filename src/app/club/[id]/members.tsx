import { useState } from 'react';

import { Box } from '@/components/box';
import { Button, IconButton } from '@/components/button';
import { TabStrip } from '@/components/controls';
import { Avatar, Badge, Card } from '@/components/display';
import { Dialog, Overlay, Sheet, SheetAction, useOverlay } from '@/components/overlay';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { List, Row } from '@/components/section';
import { Text } from '@/components/text';
import { clubs, joinRequests, ownedClubMembers } from '@/fixtures/clubs';
import { users } from '@/fixtures/people';
import { useI18n } from '@/i18n';
import { goBack, useRouteState } from '@/lib/navigation';
import { OWNED_CLUB } from '@/lib/shop';

type Answer = 'approved' | 'declined';

export default function MembersScreen() {
  const { t, fmt, ago } = useI18n();
  const [tab, setTab] = useRouteState<'requests' | 'members'>('tab', 'requests');
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [selected, setSelected] = useState('u2');
  const { overlay, open, close } = useOverlay<'memberMenu' | 'remove'>();
  const name = users[selected].name;
  const roles = { owner: t.owner, mod: t.moderator, member: t.member };
  return (
    <Screen>
      <Header
        title={t.manageMembers}
        onBack={() => goBack({ pathname: '/club/[id]', params: { id: OWNED_CLUB } })}
      />
      <TabStrip
        tabs={[
          {
            value: 'requests',
            label: t.requests,
            count: joinRequests.length - Object.keys(answers).length,
          },
          { value: 'members', label: t.members, count: clubs[OWNED_CLUB].memberCount },
        ]}
        value={tab}
        onChange={setTab}
      />
      <Body>
        {tab === 'requests' ? (
          <List>
            {joinRequests.map((request) => {
              const user = users[request.userId];
              const answer = answers[user.id];
              return (
                <Row key={user.id} top>
                  <Avatar initials={user.initials} color={user.color} />
                  <Box fill gap={6}>
                    <Text weight="600" dir="auto">
                      {user.name}
                    </Text>
                    <Text variant="cap" color="n600">
                      {fmt(t.wantsJoin, { t: ago(request.ago) })}
                    </Text>
                    {!!request.message && (
                      <Card tone="muted" style={{ paddingVertical: 8, paddingHorizontal: 10 }}>
                        <Text variant="cap" dir="auto">
                          {request.message}
                        </Text>
                      </Card>
                    )}
                    {answer ? (
                      <Badge
                        self="flex-start"
                        icon={answer === 'approved' ? 'check' : 'x'}
                        tone={answer === 'approved' ? 'green' : 'red'}
                        label={answer === 'approved' ? t.approved : t.declined}
                      />
                    ) : (
                      <Box row gap={8}>
                        <Button
                          variant="success"
                          compact
                          icon="check"
                          iconSize={16}
                          label={t.approve}
                          onPress={() => setAnswers({ ...answers, [user.id]: 'approved' })}
                        />
                        <Button
                          variant="secondary"
                          compact
                          label={t.decline}
                          onPress={() => setAnswers({ ...answers, [user.id]: 'declined' })}
                        />
                      </Box>
                    )}
                  </Box>
                </Row>
              );
            })}
          </List>
        ) : (
          <List>
            {ownedClubMembers.map(({ userId, role }) => (
              <Row key={userId}>
                <Avatar initials={users[userId].initials} color={users[userId].color} />
                <Text weight="600" dir="auto" style={{ flex: 1, textAlign: 'start' }}>
                  {users[userId].name}
                </Text>
                <Badge
                  label={roles[role]}
                  tone={role === 'owner' ? 'orange' : role === 'mod' ? 'indigo' : 'neutral'}
                />
                {role !== 'owner' && (
                  <IconButton
                    icon="more"
                    size={20}
                    label={`${t.more} — ${users[userId].name}`}
                    onPress={() => {
                      setSelected(userId);
                      open('memberMenu');
                    }}
                  />
                )}
              </Row>
            ))}
          </List>
        )}
        <BottomInset />
      </Body>
      <Overlay visible={!!overlay} onClose={close}>
        {overlay === 'memberMenu' && (
          <Sheet title={name}>
            <SheetAction icon="shield" label={t.makeMod} onPress={close} />
            <SheetAction danger icon="x" label={t.removeMember} onPress={() => open('remove')} />
          </Sheet>
        )}
        {overlay === 'remove' && (
          <Dialog
            title={fmt(t.removeT, { u: name })}
            body={t.removeB}
            confirmLabel={t.remove}
            onCancel={close}
            onConfirm={close}
          />
        )}
      </Overlay>
    </Screen>
  );
}
