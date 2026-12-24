import { router } from 'expo-router';

import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { HeroIcon } from '@/components/display';
import { Field, Input } from '@/components/fields';
import { Body, Header, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { formDefaults } from '@/fixtures/forms';
import { useI18n } from '@/i18n';
import { goBack } from '@/lib/navigation';

export default function ForgotPasswordScreen() {
  const { t } = useI18n();
  return (
    <Screen>
      <Header onBack={() => goBack('/sign-in')} />
      <Body px={24} pt={16} pb={24} gap={16}>
        <Box align="center">
          <HeroIcon icon="key" />
        </Box>
        <Text variant="h2" center accessibilityRole="header">
          {t.forgotTitle}
        </Text>
        <Text color="n600" center>
          {t.forgotSub}
        </Text>
        <Field label={t.email}>
          <Input
            ltr
            icon="at"
            defaultValue={formDefaults.email}
            placeholder={t.emailPh}
            keyboardType="email-address"
          />
        </Field>
        <Button label={t.sendLink} onPress={() => router.push('/forgot-password/sent')} />
      </Body>
    </Screen>
  );
}
