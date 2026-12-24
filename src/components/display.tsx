import { type ReactNode, useEffect, useState } from 'react';
import { Animated, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useI18n } from '@/i18n';
import type { IconName } from '@/theme/icon-paths';
import { type ColorName, colors, radius } from '@/theme/tokens';

import { Box } from './box';
import { Button, Tap } from './button';
import { Icon } from './icon';
import { Text } from './text';

export type Tone = 'neutral' | 'orange' | 'indigo' | 'red' | 'green' | 'amber';

const tones: Record<Tone, { bg: string; fg: ColorName }> = {
  neutral: { bg: colors.n100, fg: 'n700' },
  orange: { bg: colors.o100, fg: 'o800' },
  indigo: { bg: colors.indigoTint, fg: 'i700' },
  red: { bg: colors.red50, fg: 'red700' },
  green: { bg: colors.green50, fg: 'green700' },
  amber: { bg: colors.amber50, fg: 'amber800' },
};

type BadgeProps = {
  label: string;
  tone?: Tone;
  icon?: IconName;
  self?: 'flex-start';
  /** Translucent version for colored banners. */
  onDark?: string;
};

export function Badge({ label, tone = 'neutral', icon, self, onDark }: BadgeProps) {
  const { bg, fg } = tones[tone];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: bg, alignSelf: self },
        onDark !== undefined && { backgroundColor: 'rgba(255,255,255,0.16)' },
      ]}>
      {icon && <Icon name={icon} size={14} strokeWidth={2.2} color={fg} />}
      <Text variant="cap" weight="700" color={fg} tint={onDark}>
        {label}
      </Text>
    </View>
  );
}

const readableOn = (hex: string) => (hex === '#fff' ? colors.white : hex);

export function Avatar({
  initials,
  color,
  size = 36,
}: {
  initials: string;
  color: string;
  size?: number;
}) {
  const fontSize = size >= 80 ? 28 : size <= 28 ? 12 : size >= 48 ? 18 : 14;
  return (
    <View
      style={[
        styles.center,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
      ]}>
      <Text
        weight="700"
        color="white"
        center
        allowFontScaling={false}
        style={{ fontSize, lineHeight: fontSize * 1.4 }}>
        {initials}
      </Text>
    </View>
  );
}

type InitialTileProps = {
  initial: string;
  bg: string;
  fg?: string;
  size?: number;
  borderRadius?: number;
  bordered?: boolean;
};

/** Rounded square with a serif initial: clubs and shops. */
export function InitialTile({
  initial,
  bg,
  fg = '#fff',
  size = 48,
  borderRadius = 14,
  bordered,
}: InitialTileProps) {
  const fontSize = Math.round(size * 0.39);
  return (
    <View
      style={[
        styles.center,
        { width: size, height: size, borderRadius, backgroundColor: bg },
        bordered && { borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
      ]}>
      <Text
        serif
        weight="800"
        tint={readableOn(fg)}
        center
        allowFontScaling={false}
        style={{ fontSize, lineHeight: fontSize * 1.5 }}>
        {initial}
      </Text>
    </View>
  );
}

export function IconTile({
  icon,
  tone = 'neutral',
  size = 44,
  round,
  iconSize = 20,
}: {
  icon: IconName;
  tone?: Tone;
  size?: number;
  round?: boolean;
  iconSize?: number;
}) {
  const { bg, fg } = tones[tone];
  return (
    <View
      style={[
        styles.center,
        {
          width: size,
          height: size,
          borderRadius: round ? size / 2 : size > 44 ? 16 : 14,
          backgroundColor: bg,
        },
      ]}>
      <Icon name={icon} size={iconSize} color={fg} />
    </View>
  );
}

export function HeroIcon({
  icon,
  tone = 'orange',
  size = 72,
}: {
  icon: IconName;
  tone?: Tone;
  size?: number;
}) {
  const { bg, fg } = tones[tone];
  return (
    <View
      style={[
        styles.center,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg },
      ]}>
      <Icon name={icon} size={size >= 72 ? 32 : 24} color={fg} />
    </View>
  );
}

export type CardTone = 'outline' | 'muted' | 'soft' | 'lilac';

const cardStyles: Record<CardTone, ViewStyle> = {
  outline: { backgroundColor: colors.white, borderColor: colors.n200 },
  muted: { backgroundColor: colors.n50, borderColor: 'transparent' },
  soft: { backgroundColor: colors.o50, borderColor: 'transparent' },
  lilac: { backgroundColor: colors.i50, borderColor: 'transparent' },
};

type CardProps = {
  children: ReactNode;
  tone?: CardTone;
  row?: boolean;
  gap?: number;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function Card({
  children,
  tone = 'outline',
  row,
  gap = 8,
  onPress,
  accessibilityLabel,
  style,
}: CardProps) {
  const all = [
    styles.card,
    cardStyles[tone],
    { gap },
    row && { flexDirection: 'row' as const, alignItems: 'center' as const },
    style,
  ];
  return onPress ? (
    <Tap onPress={onPress} accessibilityLabel={accessibilityLabel} style={all}>
      {children}
    </Tap>
  ) : (
    <View style={all}>{children}</View>
  );
}

export type AlertTone = 'info' | 'warn' | 'error' | 'success';
const alertTones: Record<AlertTone, Tone> = {
  info: 'indigo',
  warn: 'amber',
  error: 'red',
  success: 'green',
};

type AlertProps = {
  tone: AlertTone;
  icon: IconName;
  title?: string;
  text: string;
  action?: string;
  onAction?: () => void;
};

export function Alert({ tone, icon, title, text, action, onAction }: AlertProps) {
  const { bg, fg } = tones[alertTones[tone]];
  return (
    <View
      accessibilityRole={tone === 'error' ? 'alert' : undefined}
      style={[styles.alert, { backgroundColor: bg }]}>
      <Icon name={icon} size={20} color={fg} />
      <Box fill gap={title ? 4 : 6}>
        {title && (
          <Text weight="700" color={fg}>
            {title}
          </Text>
        )}
        <Text color={fg}>{text}</Text>
        {action && (
          <Button
            variant={onAction && tone === 'warn' ? 'tertiary' : 'secondary'}
            compact
            label={action}
            onPress={onAction}
            style={{ alignSelf: 'flex-start' }}
          />
        )}
      </Box>
    </View>
  );
}

/** Full-width strip under the header: offline and preview notices. */
export function Banner({
  icon,
  text,
  tone,
  action,
  onAction,
}: {
  icon: IconName;
  text: string;
  tone: Tone;
  action?: string;
  onAction?: () => void;
}) {
  const { bg, fg } = tones[tone];
  return (
    <View style={[styles.banner, { backgroundColor: bg }]}>
      <Icon name={icon} size={20} color={fg} />
      <Text variant="label" weight="400" color={fg} style={{ flex: 1 }}>
        {text}
      </Text>
      {action && <Button variant="neutral" compact label={action} onPress={onAction} />}
    </View>
  );
}

type ProgressProps = {
  percent: number;
  height?: number;
  color?: ColorName;
  track?: ColorName;
  square?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Progress({
  percent,
  height = 8,
  color = 'o500',
  track = 'i100',
  square,
  style,
}: ProgressProps) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={[
        {
          height,
          borderRadius: square ? 0 : radius.pill,
          backgroundColor: colors[track],
          overflow: 'hidden',
        },
        style,
      ]}>
      <View
        style={{
          width: `${percent}%`,
          height: '100%',
          borderRadius: square ? 0 : radius.pill,
          backgroundColor: colors[color],
        }}
      />
    </View>
  );
}

export function GoalRing({
  percent,
  size = 72,
  children,
}: {
  percent: number;
  size?: number;
  children: ReactNode;
}) {
  const { rtl } = useI18n();
  const circumference = 97.4;
  return (
    <View style={{ width: size, height: size }}>
      <Svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        style={{ transform: [{ rotate: '-90deg' }, { scaleY: rtl ? -1 : 1 }] }}>
        <Circle cx={18} cy={18} r={15.5} fill="none" stroke={colors.i100} strokeWidth={4} />
        <Circle
          cx={18}
          cy={18}
          r={15.5}
          fill="none"
          stroke={colors.o500}
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={`${(percent / 100) * circumference} ${circumference}`}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>{children}</View>
    </View>
  );
}

type EmptyStateProps = {
  icon?: IconName;
  tone?: Tone;
  art?: ReactNode;
  title?: string;
  titleDir?: 'auto';
  body?: ReactNode;
  children?: ReactNode;
  pt?: number;
  pb?: number;
};

export function EmptyState({
  icon,
  tone,
  art,
  title,
  titleDir,
  body,
  children,
  pt = 32,
  pb = 32,
}: EmptyStateProps) {
  return (
    <Box align="center" gap={12} px={28} pt={pt} pb={pb}>
      {icon && <HeroIcon icon={icon} tone={tone} />}
      {art}
      {title && (
        <Text
          variant="h2"
          center
          dir={titleDir}
          accessibilityRole="header"
          style={{ textAlign: 'center' }}>
          {title}
        </Text>
      )}
      {typeof body === 'string' ? (
        <Text color="n600" center>
          {body}
        </Text>
      ) : (
        body
      )}
      {children}
    </Box>
  );
}

/** Pulsing placeholder block for loading states. */
export function Skeleton({
  width = '100%',
  height,
  borderRadius = 10,
}: {
  width?: number | `${number}%`;
  height: number;
  borderRadius?: number;
}) {
  const [opacity] = useState(() => new Animated.Value(1));
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);
  return (
    <Animated.View style={{ width, height, borderRadius, backgroundColor: colors.n200, opacity }} />
  );
}

export type KeyValueRow = [label: string, value: string];

/** Label and value pairs in two aligned columns. Long values wrap. */
export function KeyValues({ rows, valueEnd }: { rows: KeyValueRow[]; valueEnd?: boolean }) {
  return (
    <Box gap={10}>
      {rows.map(([label, value]) => (
        <Box key={label} row align="flex-start" gap={16}>
          <Text color="n600" style={valueEnd ? undefined : { width: '36%' }}>
            {label}
          </Text>
          <Text weight="600" style={[{ flex: 1 }, valueEnd && { textAlign: 'end' }]}>
            {value}
          </Text>
        </Box>
      ))}
    </Box>
  );
}

export function Kpi({
  value,
  label,
  onPress,
  children,
}: {
  value?: string;
  label: string;
  onPress?: () => void;
  children?: ReactNode;
}) {
  const content = (
    <>
      {value !== undefined && (
        <Text weight="700" style={styles.kpiValue}>
          {value}
        </Text>
      )}
      <Text variant="cap" color="n600">
        {label}
      </Text>
      {children}
    </>
  );
  return onPress ? (
    <Tap onPress={onPress} style={styles.kpi}>
      {content}
    </Tap>
  ) : (
    <View style={styles.kpi}>{content}</View>
  );
}

export function Stat({
  value,
  label,
  onPress,
}: {
  value: string;
  label: string;
  onPress?: () => void;
}) {
  return (
    <Tap
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      onPress={onPress}
      style={styles.stat}>
      <Text weight="700" center style={{ fontSize: 18, lineHeight: 22 }}>
        {value}
      </Text>
      <Text variant="cap" color="n600" center>
        {label}
      </Text>
    </Tap>
  );
}

/** Two equal columns that wrap. */
export function Grid({ children, gap = 12 }: { children: ReactNode[]; gap?: number }) {
  const rows: ReactNode[][] = [];
  children.forEach((child, index) => {
    if (index % 2 === 0) rows.push([child]);
    else rows[rows.length - 1].push(child);
  });
  return (
    <View style={{ gap }}>
      {rows.map((row, index) => (
        <View key={index} style={{ flexDirection: 'row', gap, alignItems: 'stretch' }}>
          <View style={styles.cell}>{row[0]}</View>
          <View style={styles.cell}>{row[1]}</View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 24,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: radius.pill,
    maxWidth: '100%',
  },
  card: { borderWidth: 1, borderRadius: radius.card, padding: 16 },
  alert: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  kpi: {
    flexGrow: 1,
    borderWidth: 1,
    borderColor: colors.n200,
    borderRadius: 16,
    padding: 12,
    gap: 2,
  },
  kpiValue: { fontSize: 22, lineHeight: 28 },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: 14,
    backgroundColor: colors.n50,
  },
  cell: { flex: 1, minWidth: 0 },
});
