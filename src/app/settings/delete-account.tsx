import { router } from 'expo-router';
import { useState } from 'react';

import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { CheckRow } from '@/components/controls';
import { Alert, HeroIcon } from '@/components/display';
import { Field, Input } from '@/components/fields';
import { Icon } from '@/components/icon';
import { Dialog, Overlay, useOverlay } from '@/components/overlay';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { clubs } from '@/fixtures/clubs';
import { useI18n } from '@/i18n';
import { goBack } from '@/lib/navigation';
import { OWNED_CLUB } from '@/lib/shop';

export default function DeleteAccountScreen() {
  const { t, fmt } = useI18n();
  const [password, setPassword] = useState('');
  const [understood, setUnderstood] = useState(false);
  const { overlay, open, close } = useOverlay<'confirm'>();
  const club = clubs[OWNED_CLUB];
  const back = () => goBack('/settings/account');
  return (
    <Screen>
      <Header border title={t.deleteAccount} onBack={back} />
      <Body px={20} pt={16} pb={24} gap={16}>
        <Box align="center" gap={16}>
          <HeroIcon icon="trash" tone="red" />
          <Text variant="h2" center>
            {t.delAccT}
          </Text>
        </Box>
        <Text weight="600">{t.delAccB}</Text>
        <Box gap={8}>
          {[t.del1, t.del2, t.del3].map((item) => (
            <Box key={item} row gap={8} align="flex-start">
              <Icon name="x" size={20} color="red700" />
              <Text style={{ flex: 1 }}>{item}</Text>
            </Box>
          ))}
        </Box>
        <Alert
          tone="warn"
          icon="alert"
          text={fmt(t.ownerWarn, { c: club.name, n: club.memberCount })}
          action={t.transfer}
          onAction={() =>
            router.push({ pathname: '/club/[id]/members', params: { id: club.id, tab: 'members' } })
          }
        />
        <Field label={t.confirmPwL}>
          <Input ltr password icon="key" onChangeText={setPassword} />
        </Field>
        <CheckRow
          label={t.understand}
          checked={understood}
          onPress={() => setUnderstood(!understood)}
        />
      </Body>
      <ActionBar>
        <Button variant="secondary" grow label={t.cancel} onPress={back} />
        <Button
          variant="dangerStrong"
          grow
          label={t.deleteAccount}
          disabled={!understood || !password}
          onPress={() => open('confirm')}
        />
      </ActionBar>
      <Overlay visible={!!overlay} onClose={close}>
        <Dialog
          icon={<HeroIcon icon="alert" tone="red" size={48} />}
          title={t.delAccFinalT}
          body={t.delAccFinalB}
          confirmLabel={t.deleteAccount}
          onCancel={close}
          onConfirm={() => {
            close();
            router.dismissAll();
            router.replace('/account-deleted');
          }}
        />
      </Overlay>
    </Screen>
  );
}
