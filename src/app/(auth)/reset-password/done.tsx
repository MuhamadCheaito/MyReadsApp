import { router } from 'expo-router';

import { Button } from '@/components/button';
import { HeroIcon } from '@/components/display';
import { Body, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { useI18n } from '@/i18n';

export default function PasswordUpdatedScreen() {
  const { t } = useI18n();
  return (
    <Screen>
      <Body px={24} gap={16} centered style={{ alignItems: 'center' }}>
        <HeroIcon icon="checkCircle" tone="green" />
        <Text variant="h2" center accessibilityRole="header">
          {t.resetDoneTitle}
        </Text>
        <Text color="n600" center>
          {t.resetDoneSub}
        </Text>
        <Button
          label={t.signIn}
          onPress={() => router.dismissTo('/sign-in')}
          style={{ alignSelf: 'stretch' }}
        />
      </Body>
    </Screen>
  );
}
