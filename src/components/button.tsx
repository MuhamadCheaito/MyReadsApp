import type { ReactNode } from 'react';
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import { useI18n } from '@/i18n';
import type { IconName } from '@/theme/icon-paths';
import { type ColorName, colors, radius } from '@/theme/tokens';

import { Icon } from './icon';
import { Text } from './text';

type TapProps = Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> };

/** Pressable with the shared pressed state. Use it for rows, cards and covers. */
export function Tap({ style, ...rest }: TapProps) {
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      style={({ pressed }) => [style, pressed && { opacity: 0.7 }]}
    />
  );
}

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'neutral'
  | 'danger'
  | 'dangerStrong'
  | 'success'
  | 'social';

type Palette = { bg: string; pressed: string; border: string; label: ColorName };

const palettes: Record<ButtonVariant, Palette> = {
  primary: { bg: colors.o500, pressed: colors.oPressed, border: 'transparent', label: 'i900' },
  secondary: { bg: colors.i50, pressed: colors.i200, border: colors.i100, label: 'i700' },
  tertiary: { bg: 'transparent', pressed: colors.i50, border: 'transparent', label: 'i600' },
  neutral: { bg: 'transparent', pressed: colors.n100, border: 'transparent', label: 'n700' },
  danger: { bg: colors.red50, pressed: colors.red100, border: colors.red100, label: 'red700' },
  dangerStrong: { bg: colors.red700, pressed: '#991B1B', border: colors.red700, label: 'white' },
  success: {
    bg: colors.green50,
    pressed: colors.greenBorder,
    border: colors.greenBorder,
    label: 'green700',
  },
  social: { bg: colors.white, pressed: colors.n50, border: colors.n300, label: 'ink' },
};

export type ButtonProps = {
  /** String label. Pass `children` instead when the label mixes weights. */
  label?: string;
  children?: ReactNode;
  variant?: ButtonVariant;
  compact?: boolean;
  /** Share the width of a row with sibling buttons. */
  grow?: boolean;
  icon?: IconName;
  iconFlip?: boolean;
  iconSize?: number;
  leading?: ReactNode;
  trailingIcon?: IconName;
  disabled?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  children,
  variant = 'primary',
  compact,
  grow,
  icon,
  iconFlip,
  iconSize,
  leading,
  trailingIcon,
  disabled,
  onPress,
  accessibilityLabel,
  style,
}: ButtonProps) {
  const palette = palettes[variant];
  const isText = variant === 'tertiary' || variant === 'neutral';
  const labelColor: ColorName = disabled ? 'n500' : palette.label;
  const glyph = iconSize ?? (compact ? 18 : 20);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        compact && styles.compact,
        isText && styles.textOnly,
        grow && styles.grow,
        {
          backgroundColor: disabled
            ? isText
              ? 'transparent'
              : colors.n100
            : pressed
              ? palette.pressed
              : palette.bg,
          borderColor: disabled ? 'transparent' : palette.border,
        },
        pressed && { transform: [{ scale: 0.985 }] },
        style,
      ]}>
      {leading}
      {icon && <Icon name={icon} size={glyph} color={labelColor} flip={iconFlip} />}
      {label !== undefined && (
        <Text
          variant={compact ? 'buttonCompact' : 'button'}
          weight={variant === 'primary' ? '700' : '600'}
          color={labelColor}
          center
          style={styles.label}>
          {label}
        </Text>
      )}
      {children}
      {trailingIcon && (
        <Icon name={trailingIcon} size={compact ? 16 : 20} color={labelColor} flip />
      )}
    </Pressable>
  );
}

/** One main action with a second target that opens every other option. */
export function SplitButton({
  onMore,
  moreLabel,
  ...button
}: ButtonProps & { onMore: () => void; moreLabel: string }) {
  return (
    <View style={styles.split}>
      <Button
        {...button}
        style={{ flexGrow: 1, flexShrink: 1, borderTopEndRadius: 4, borderBottomEndRadius: 4 }}
      />
      <Button
        icon="chevD"
        accessibilityLabel={moreLabel}
        onPress={onMore}
        style={{
          width: 48,
          paddingHorizontal: 0,
          borderTopStartRadius: 4,
          borderBottomStartRadius: 4,
        }}
      />
    </View>
  );
}

type IconButtonProps = {
  icon: IconName;
  label: string;
  onPress?: () => void;
  color?: ColorName;
  tint?: string;
  size?: number;
  flip?: boolean;
  disabled?: boolean;
  /** Count shown in the red dot. Zero hides it. */
  badge?: number;
  style?: StyleProp<ViewStyle>;
};

/** Icon-only button with a 44 pt target. */
export function IconButton({
  icon,
  label,
  onPress,
  color = 'n700',
  tint,
  size = 24,
  flip,
  disabled,
  badge,
  style,
}: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        pressed && { backgroundColor: tint ? 'rgba(255,255,255,0.16)' : colors.i100 },
        style,
      ]}>
      <Icon name={icon} size={size} color={disabled ? 'n400' : color} tint={tint} flip={flip} />
      {!!badge && (
        <View style={styles.dot}>
          <Text weight="700" color="white" center style={{ fontSize: 11, lineHeight: 18 }}>
            {badge}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

/** The bar's back or close control. It keeps the same position in both directions. */
export function BackButton({
  onPress,
  close,
  tint,
}: {
  onPress: () => void;
  close?: boolean;
  tint?: string;
}) {
  const { t } = useI18n();
  return (
    <IconButton
      icon={close ? 'x' : 'chevL'}
      label={close ? t.close : t.back}
      onPress={onPress}
      tint={tint}
      flip={!close}
    />
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    paddingVertical: 11,
    paddingHorizontal: 20,
    borderRadius: radius.control,
    borderWidth: 1.5,
    maxWidth: '100%',
  },
  compact: {
    minHeight: 44,
    paddingVertical: 9,
    paddingHorizontal: 14,
    gap: 6,
    borderRadius: radius.compact,
  },
  textOnly: { paddingHorizontal: 12 },
  grow: { flexGrow: 1, flexShrink: 1, flexBasis: 128, paddingHorizontal: 14 },
  label: { flexShrink: 1 },
  split: { flexDirection: 'row', gap: 2, flexGrow: 1, flexShrink: 1 },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  dot: {
    position: 'absolute',
    top: 2,
    end: 0,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.white,
    backgroundColor: colors.red600,
    paddingHorizontal: 5,
  },
});
