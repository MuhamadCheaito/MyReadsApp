import { useI18n } from '@/i18n';
import type { Visibility } from '@/types';

import { Box } from '../box';
import { OptionCard } from '../controls';

/** Private or public choice for a highlight. Used in the form and in the sheet. */
export function VisibilityOptions({
  value,
  onChange,
}: {
  value: Visibility;
  onChange: (value: Visibility) => void;
}) {
  const { t } = useI18n();
  return (
    <Box gap={8}>
      <OptionCard
        icon="lock"
        title={t.private}
        subtitle={t.privD}
        selected={value === 'priv'}
        onPress={() => onChange('priv')}
      />
      <OptionCard
        icon="globe"
        title={t.public}
        subtitle={t.pubD}
        selected={value === 'pub'}
        onPress={() => onChange('pub')}
      />
    </Box>
  );
}
