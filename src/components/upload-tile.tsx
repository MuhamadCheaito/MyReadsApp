import { StyleSheet } from 'react-native';

import type { IconName } from '@/theme/icon-paths';
import { colors } from '@/theme/tokens';

import { Tap } from './button';
import { Icon } from './icon';
import { Text } from './text';

export function UploadTile({ icon, label }: { icon: IconName; label: string }) {
  return (
    <Tap style={styles.tile}>
      <Icon name={icon} size={20} color="n600" />
      <Text variant="cap" color="n600" center>
        {label}
      </Text>
    </Tap>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: 88,
    height: 88,
    borderRadius: 10,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.n400,
    backgroundColor: colors.n50,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
});
