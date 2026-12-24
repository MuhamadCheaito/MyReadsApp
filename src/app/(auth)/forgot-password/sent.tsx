import { router } from 'expo-router';

import { Button } from '@/components/button';
import { HeroIcon } from '@/components/display';
import { Body, Header, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { formDefaults } from '@/fixtures/forms';
import { useI18n } from '@/i18n';
import { goBack } from '@/lib/navigation';

export default function ResetLinkSentScreen() {
  const { t } = useI18n();
  return (
    <Screen>
      <Header onBack={() => goBack('/forgot-password')} />
      <Body px={24} pt={24} pb={24} gap={16} style={{ alignItems: 'center' }}>
        <HeroIcon icon="mail" tone="indigo" />
        <Text variant="h2" center accessibilityRole="header">
          {t.sentTitle}
        </Text>
        <Text weight="600" center>
          {formDefaults.email}
        </Text>
        <Text color="n600" center>
          {t.sentSub}
        </Text>
        <Button
          label={t.openLink}
          onPress={() => router.push('/reset-password')}
          style={{ alignSelf: 'stretch', marginTop: 24 }}
        />
        <Button variant="tertiary" compact label={t.resend} />
      </Body>
    </Screen>
  );
}
