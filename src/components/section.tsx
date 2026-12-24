import { Children, type ReactNode } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { colors, radius } from '@/theme/tokens';

import { Box } from './box';
import { Button, Tap } from './button';
import { Text } from './text';

type SectionProps = {
  title?: string;
  subtitle?: string;
  action?: string;
  onAction?: () => void;
  aside?: ReactNode;
  pt?: number;
  pb?: number;
  children: ReactNode;
};

/** Titled block on a scrolling screen, with an optional "See all" action. */
export function Section({
  title,
  subtitle,
  action,
  onAction,
  aside,
  pt = 24,
  pb,
  children,
}: SectionProps) {
  return (
    <View style={{ gap: 12, paddingTop: pt, paddingBottom: pb }}>
      {title !== undefined && (
        <View style={[styles.head, (action || aside) !== undefined && { minHeight: 44 }]}>
          <Text variant="h3" accessibilityRole="header" style={{ flexShrink: 1 }}>
            {title}
          </Text>
          {action && <Button variant="tertiary" compact label={action} onPress={onAction} />}
          {aside}
        </View>
      )}
      {subtitle && (
        <Text variant="cap" color="n600" style={{ paddingHorizontal: 20, marginTop: -8 }}>
          {subtitle}
        </Text>
      )}
      {children}
    </View>
  );
}

/** Small uppercase group heading used on settings-style lists. */
export function Overline({
  children,
  color = 'n600',
  pt = 20,
}: {
  children: string;
  color?: 'n600' | 'red700';
  pt?: number;
}) {
  return (
    <Text
      variant="overline"
      color={color}
      accessibilityRole="header"
      style={{ paddingHorizontal: 20, paddingTop: pt, paddingBottom: 4 }}>
      {children}
    </Text>
  );
}

/** Rows separated by hairlines. */
export function List({
  children,
  style,
  card,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  card?: boolean;
}) {
  const rows = Children.toArray(children);
  return (
    <View style={[card && styles.card, style]}>
      {rows.map((row, index) => (
        <View key={index} style={index > 0 && styles.divider}>
          {row}
        </View>
      ))}
    </View>
  );
}

type RowProps = {
  children: ReactNode;
  onPress?: () => void;
  top?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function Row({ children, onPress, top, style, accessibilityLabel }: RowProps) {
  const rowStyle = [styles.row, top && { alignItems: 'flex-start' as const }, style];
  return onPress ? (
    <Tap onPress={onPress} accessibilityLabel={accessibilityLabel} style={rowStyle}>
      {children}
    </Tap>
  ) : (
    <View style={rowStyle}>{children}</View>
  );
}

export const Divider = () => <Box style={{ height: 1, backgroundColor: colors.n200 }} />;

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingStart: 20,
    paddingEnd: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.n100 },
  card: {
    borderWidth: 1,
    borderColor: colors.n200,
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: colors.white,
  },
});
