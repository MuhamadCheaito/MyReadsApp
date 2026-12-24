import { router } from 'expo-router';
import { useState } from 'react';

import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { Field, HelpText, Input } from '@/components/fields';
import { Body, Header, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { formDefaults } from '@/fixtures/forms';
import { useI18n } from '@/i18n';
import { goBack } from '@/lib/navigation';

export default function ResetPasswordScreen() {
  const { t } = useI18n();
  const [password, setPassword] = useState(formDefaults.newPassword);
  const [repeat, setRepeat] = useState(formDefaults.newPassword);
  const checks = [
    { label: t.req8, met: password.length >= 8 },
    { label: t.reqNum, met: /\d/.test(password) },
    { label: t.reqMatch, met: password.length > 0 && password === repeat },
  ];
  return (
    <Screen>
      <Header onBack={() => goBack('/forgot-password/sent')} />
      <Body px={24} pt={8} pb={24} gap={16}>
        <Text variant="h2" accessibilityRole="header">
          {t.resetTitle}
        </Text>
        <Field label={t.newPw}>
          <Input ltr password icon="key" defaultValue={password} onChangeText={setPassword} />
        </Field>
        <Field label={t.confirmPw}>
          <Input ltr password icon="key" defaultValue={repeat} onChangeText={setRepeat} />
        </Field>
        <Box gap={6}>
          {checks.map((check) => (
            <HelpText
              key={check.label}
              icon={check.met ? 'checkCircle' : 'x'}
              tone={check.met ? 'success' : 'muted'}>
              {check.label}
            </HelpText>
          ))}
        </Box>
        <Button
          label={t.savePw}
          disabled={checks.some((check) => !check.met)}
          onPress={() => router.push('/reset-password/done')}
        />
      </Body>
    </Screen>
  );
}
