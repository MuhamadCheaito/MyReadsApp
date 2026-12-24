import { router } from 'expo-router';

import { Artwork } from '@/components/brand';
import { Button } from '@/components/button';
import { Body, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { useI18n } from '@/i18n';

export default function AccountDeletedScreen() {
  const { t } = useI18n();
  return (
    <Screen>
      <Body px={24} gap={16} centered style={{ alignItems: 'center' }}>
        <Artwork name="mark" width={64} opacity={0.6} label="MyReads" />
        <Text variant="h2" center accessibilityRole="header">
          {t.deletedT}
        </Text>
        <Text color="n600" center>
          {t.deletedB}
        </Text>
        <Button
          label={t.backToStart}
          onPress={() => router.replace('/start')}
          style={{ alignSelf: 'stretch' }}
        />
      </Body>
    </Screen>
  );
}
