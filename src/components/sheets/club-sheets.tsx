import { router } from 'expo-router';
import { useState } from 'react';

import { threadDraft } from '@/fixtures/forms';
import { useI18n } from '@/i18n';
import type { ClubView } from '@/lib/clubs';

import { Button } from '../button';
import { SwitchMark, SwitchRow } from '../controls';
import { Card } from '../display';
import { Field, HelpText, Input, TextArea } from '../fields';
import { Sheet, SheetAction } from '../overlay';
import { Text } from '../text';

type ClubSheetProps = { club: ClubView; onClose: () => void };

export function JoinRequestSheet({ club, onClose }: ClubSheetProps) {
  const { t } = useI18n();
  const send = () => {
    onClose();
    router.push({
      pathname: '/club/[id]',
      params: { id: club.id, membership: 'pending', toast: 'requestSent' },
    });
  };
  return (
    <Sheet
      title={t.requestJoin}
      subtitle={club.name}
      onClose={onClose}
      gap={12}
      footer={<Button grow icon="send" iconFlip label={t.sendRequest} onPress={send} />}>
      <TextArea rows={3} placeholder={t.introPh} />
      <HelpText icon="info">{t.requestHelp}</HelpText>
    </Sheet>
  );
}

export function NewThreadSheet({ club, filled, onClose }: ClubSheetProps & { filled?: boolean }) {
  const { t } = useI18n();
  const [spoiler, setSpoiler] = useState(false);
  return (
    <Sheet
      title={t.newDiscussion}
      subtitle={club.name}
      onClose={onClose}
      gap={12}
      footer={<Button grow label={t.postThread} onPress={onClose} />}>
      <Field label={t.threadTitle}>
        <Input defaultValue={filled ? threadDraft.title : ''} placeholder={t.threadTitlePh} />
      </Field>
      <Field label={t.threadBody}>
        <TextArea
          rows={3}
          defaultValue={filled ? threadDraft.body : ''}
          placeholder={t.threadBodyPh}
        />
      </Field>
      <SwitchRow
        strong
        title={t.containsSpoilers}
        subtitle={t.spoilerOn}
        on={spoiler}
        onPress={() => setSpoiler(!spoiler)}
      />
    </Sheet>
  );
}

type ClubOptionsProps = ClubSheetProps & { onReport: () => void; onLeave: () => void };

export function ClubOptionsSheet({ club, onClose, onReport, onLeave }: ClubOptionsProps) {
  const { t } = useI18n();
  const [muted, setMuted] = useState(false);
  const leaveSheetFor = (navigate: () => void) => () => {
    onClose();
    navigate();
  };
  return (
    <Sheet>
      {club.membership === 'owner' && (
        <>
          <SheetAction
            icon="edit"
            label={t.editClub}
            onPress={leaveSheetFor(() =>
              router.push({ pathname: '/club/edit', params: { id: club.id } }),
            )}
          />
          <SheetAction
            icon="users"
            label={t.manageMembers}
            onPress={leaveSheetFor(() =>
              router.push({ pathname: '/club/[id]/members', params: { id: club.id } }),
            )}
          />
          <SheetAction
            icon="store"
            label={t.sh_clubShop}
            onPress={leaveSheetFor(() =>
              router.push({ pathname: '/club/[id]/shop-settings', params: { id: club.id } }),
            )}
          />
        </>
      )}
      <SheetAction icon="share" label={t.shareClub} onPress={onClose} />
      {club.isMember && (
        <SheetAction
          icon="bellOff"
          label={t.muteClub}
          onPress={() => setMuted(!muted)}
          trailing={<SwitchMark on={muted} />}
        />
      )}
      <SheetAction icon="flag" label={t.reportClub} onPress={onReport} />
      {club.membership === 'joined' && (
        <SheetAction danger flip icon="logout" label={t.leaveClub} onPress={onLeave} />
      )}
    </Sheet>
  );
}

export function LeavingAppSheet({
  name,
  url,
  onClose,
}: {
  name: string;
  url: string;
  onClose: () => void;
}) {
  const { t } = useI18n();
  return (
    <Sheet
      title={t.sh_leavingT}
      onClose={onClose}
      gap={12}
      footer={
        <>
          <Button variant="secondary" grow label={t.cancel} onPress={onClose} />
          <Button grow icon="external" label={t.sh_continueSite} onPress={onClose} />
        </>
      }>
      <Card tone="muted" gap={4}>
        <Text weight="600" dir="auto">
          {name}
        </Text>
        <Text variant="cap" color="n600" dir="ltr">
          {url}
        </Text>
      </Card>
      <Text color="n600">{t.sh_leavingB}</Text>
    </Sheet>
  );
}
