import { StyleSheet } from 'react-native';

import { useI18n } from '@/i18n';
import { colors } from '@/theme/tokens';

import { Tap } from './button';
import { Icon } from './icon';
import { Text } from './text';

/** Covers spoiler text until the reader asks for it. Without `onShow` it is only a notice. */
export function SpoilerCover({
  label,
  small,
  onShow,
}: {
  label: string;
  small?: boolean;
  onShow?: () => void;
}) {
  const { t } = useI18n();
  return (
    <Tap
      disabled={!onShow}
      onPress={onShow}
      style={[styles.cover, small && { paddingVertical: 10, paddingHorizontal: 12 }]}>
      <Icon name="eyeOff" size={20} />
      <Text variant={small ? 'cap' : 't2'} color="n700" style={{ flex: 1 }}>
        {label}
      </Text>
      {onShow && (
        <Text variant={small ? 'cap' : 't2'} weight="600" color="i600">
          {t.show}
        </Text>
      )}
    </Tap>
  );
}

const styles = StyleSheet.create({
  cover: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: colors.n100,
  },
});
