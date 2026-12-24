import { StyleSheet, View } from 'react-native';

import type { IconName } from '@/theme/icon-paths';

import { Box } from './box';
import { InitialTile } from './display';
import { Icon } from './icon';
import { Text } from './text';

type ShopBannerProps = {
  logo: string;
  color: string;
  name: string;
  detail: string;
  detailIcon?: IconName;
};

export function ShopBanner({ logo, color, name, detail, detailIcon }: ShopBannerProps) {
  return (
    <View style={[styles.banner, { backgroundColor: color }]}>
      <InitialTile
        bordered
        size={52}
        borderRadius={12}
        initial={logo}
        bg="rgba(255,255,255,0.18)"
      />
      <Box fill gap={4}>
        <Text variant="h3" color="white" dir="auto">
          {name}
        </Text>
        <Box row gap={4} align="flex-start">
          {detailIcon && <Icon name={detailIcon} size={16} color="white" />}
          <Text variant="cap" color="white" dir="auto" lines={2} style={{ flex: 1 }}>
            {detail}
          </Text>
        </Box>
      </Box>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18 },
});
