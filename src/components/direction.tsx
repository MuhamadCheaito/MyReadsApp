import type { ReactNode } from 'react';
import { Platform, View, type ViewStyle } from 'react-native';

import { useI18n } from '@/i18n';
import type { Direction } from '@/lib/text-direction';

type DirectionProps = { style?: ViewStyle };

/** Native takes direction as a style. React Native Web takes it as a `dir` attribute. */
export const directionProps = (direction: Direction): DirectionProps =>
  Platform.OS === 'web' ? ({ dir: direction } as DirectionProps) : { style: { direction } };

/**
 * Applies the app language's direction to a subtree, so switching language takes effect at once
 * instead of needing the restart that `I18nManager.forceRTL` does. Modals need their own copy.
 */
export function DirectionRoot({ children }: { children: ReactNode }) {
  const { rtl } = useI18n();
  const { style, ...rest } = directionProps(rtl ? 'rtl' : 'ltr');
  return (
    <View {...rest} style={[{ flex: 1 }, style]}>
      {children}
    </View>
  );
}
