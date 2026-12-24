import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '@/i18n';
import { colors } from '@/theme/tokens';

import { IconButton } from './button';
import { SearchField } from './fields';

type ComposerProps = {
  placeholder: string;
  defaultValue?: string;
  leading?: ReactNode;
  above?: ReactNode;
  below?: ReactNode;
};

/** Comment and reply box pinned under a conversation. */
export function Composer({ placeholder, defaultValue, leading, above, below }: ComposerProps) {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.box, { paddingBottom: insets.bottom }]}>
      {above}
      <View style={styles.row}>
        {leading}
        <SearchField
          icon={false}
          returnKeyType="default"
          placeholder={placeholder}
          defaultValue={defaultValue}
        />
        <IconButton icon="send" flip color="i600" label={t.send} />
      </View>
      {below}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderTopWidth: 1, borderTopColor: colors.n200, backgroundColor: colors.white },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingStart: 12,
    paddingEnd: 8,
  },
});
