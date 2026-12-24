import { useI18n } from '@/i18n';

import { Box } from './box';
import { Button } from './button';
import { FacebookLogo, GoogleLogo } from './icon';
import { Text } from './text';

export function SocialButtons({ onPress }: { onPress: () => void }) {
  const { t } = useI18n();
  return (
    <Box gap={12}>
      <Button variant="social" leading={<GoogleLogo />} label={t.contGoogle} onPress={onPress} />
      <Button
        variant="social"
        leading={<FacebookLogo />}
        label={t.contFacebook}
        onPress={onPress}
      />
    </Box>
  );
}

export function OrDivider({ label }: { label: string }) {
  return (
    <Box row gap={12} py={18}>
      <Box bg="n200" style={{ flex: 1, height: 1 }} />
      <Text variant="label" weight="400" color="n500">
        {label}
      </Text>
      <Box bg="n200" style={{ flex: 1, height: 1 }} />
    </Box>
  );
}
