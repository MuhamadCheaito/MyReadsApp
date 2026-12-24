import { type ReactNode, useRef } from 'react';
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import { useI18n } from '@/i18n';
import type { IconName } from '@/theme/icon-paths';
import { colors, radius, shadows } from '@/theme/tokens';

import { Box } from './box';
import { Tap } from './button';
import { IconTile } from './display';
import { Icon } from './icon';
import { Text } from './text';

export type Option<T extends string | number> = { value: T; label: string };

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  compact?: boolean;
  /** Show a check mark while selected. */
  check?: boolean;
  icon?: IconName;
  trailing?: ReactNode;
  dir?: 'auto';
  style?: StyleProp<ViewStyle>;
};

export function Chip({
  label,
  selected,
  onPress,
  compact,
  check,
  icon,
  trailing,
  dir,
  style,
}: ChipProps) {
  const fg = selected ? 'white' : 'n700';
  return (
    <Pressable
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={{ selected: !!selected }}
      hitSlop={compact ? { top: 4, bottom: 4 } : undefined}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        compact && styles.chipCompact,
        selected && { backgroundColor: colors.i900, borderColor: colors.i900 },
        pressed && { opacity: 0.7 },
        style,
      ]}>
      {check && selected && <Icon name="check" size={16} color={fg} />}
      {icon && <Icon name={icon} size={16} color={fg} />}
      <Text
        variant={compact ? 'label' : 'buttonCompact'}
        color={fg}
        dir={dir}
        lines={1}
        style={{ flexShrink: 1, textAlign: 'start' }}>
        {label}
      </Text>
      {trailing}
    </Pressable>
  );
}

export const ChipGroup = ({ children, center }: { children: ReactNode; center?: boolean }) => (
  <Box row wrap gap={8} justify={center ? 'center' : undefined}>
    {children}
  </Box>
);

type SegmentedProps<T extends string | number> = {
  options: (Option<T> & { icon?: IconName; disabled?: boolean })[];
  value: T;
  onChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
};

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  style,
}: SegmentedProps<T>) {
  return (
    <View accessibilityRole="tablist" style={[styles.segmented, style]}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected, disabled: !!option.disabled }}
            disabled={option.disabled}
            hitSlop={{ top: 3, bottom: 3 }}
            onPress={() => onChange(option.value)}
            style={[styles.segment, selected && styles.segmentSelected]}>
            {option.icon ? (
              <Icon name={option.icon} size={20} color={selected ? 'ink' : 'n600'} />
            ) : (
              <Text
                variant="buttonCompact"
                center
                color={option.disabled ? 'n400' : selected ? 'ink' : 'n600'}
                style={option.disabled && { textDecorationLine: 'line-through' }}>
                {option.label}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

type TabStripProps<T extends string> = {
  tabs: (Option<T> & { count?: number })[];
  value: T;
  onChange: (value: T) => void;
  trailing?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Underlined, scrollable tabs with optional counts. */
export function TabStrip<T extends string>({
  tabs,
  value,
  onChange,
  trailing,
  style,
}: TabStripProps<T>) {
  const { rtl } = useI18n();
  const scroller = useRef<ScrollViewInstance>(null);
  return (
    <ScrollView
      ref={scroller}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={[styles.tabs, style]}
      contentContainerStyle={{ paddingHorizontal: 12, gap: 4, flexGrow: 1 }}>
      {tabs.map((tab) => {
        const selected = tab.value === value;
        return (
          <Tap
            key={tab.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(tab.value)}
            // Brings a tab that another screen linked to into view.
            onLayout={({ nativeEvent }) => {
              if (selected && !rtl) {
                scroller.current?.scrollTo({
                  x: Math.max(0, nativeEvent.layout.x - 80),
                  animated: false,
                });
              }
            }}
            style={[styles.tab, selected && { borderBottomColor: colors.o500 }]}>
            <Text weight={selected ? '700' : '600'} color={selected ? 'ink' : 'n600'}>
              {tab.label}
            </Text>
            {tab.count !== undefined && (
              <View style={[styles.tabCount, selected && { backgroundColor: colors.o100 }]}>
                <Text variant="cap" weight="700" color={selected ? 'o800' : 'n700'}>
                  {tab.count}
                </Text>
              </View>
            )}
          </Tap>
        );
      })}
      {trailing}
    </ScrollView>
  );
}

export function Radio({ selected }: { selected: boolean }) {
  return (
    <View style={[styles.radio, selected && { borderColor: colors.i600 }]}>
      {selected && <View style={styles.radioDot} />}
    </View>
  );
}

export function Checkbox({ checked }: { checked: boolean }) {
  return (
    <View
      style={[
        styles.checkbox,
        checked && { backgroundColor: colors.i600, borderColor: colors.i600 },
      ]}>
      {checked && <Icon name="check" size={16} strokeWidth={3} color="white" />}
    </View>
  );
}

export function SwitchMark({ on }: { on: boolean }) {
  return (
    <View style={[styles.switch, on && { backgroundColor: colors.i600 }]}>
      <View style={[styles.knob, { start: on ? 21 : 3 }]} />
    </View>
  );
}

type OptionCardProps = {
  selected: boolean;
  onPress: () => void;
  icon?: IconName;
  orange?: boolean;
  title: string;
  subtitle?: string;
  titleSmall?: boolean;
  /** Fixed content direction, for the language names. */
  dir?: 'ltr' | 'rtl';
};

/** Bordered single-choice option with an icon, a description and a radio mark. */
export function OptionCard({
  selected,
  onPress,
  icon,
  orange,
  title,
  subtitle,
  titleSmall,
  dir,
}: OptionCardProps) {
  return (
    <Tap
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.option,
        selected && {
          borderColor: colors.i500,
          borderWidth: 2,
          backgroundColor: colors.i50,
          paddingHorizontal: 13.5,
          paddingVertical: 9.5,
        },
      ]}>
      {icon && <IconTile icon={icon} tone={orange ? 'orange' : 'neutral'} />}
      <Box fill gap={titleSmall ? 4 : 0}>
        <Text variant={titleSmall ? 't2' : 'h3'} weight="600" dir={dir}>
          {title}
        </Text>
        {!!subtitle && (
          <Text variant="cap" color="n600" dir={dir}>
            {subtitle}
          </Text>
        )}
      </Box>
      <Radio selected={selected} />
    </Tap>
  );
}

type ToggleRowProps = {
  title: string;
  subtitle?: string;
  on: boolean;
  onPress: () => void;
  strong?: boolean;
  /** `row` adds the padding of a full-width list row. */
  row?: boolean;
};

export function SwitchRow({ title, subtitle, on, onPress, strong, row }: ToggleRowProps) {
  return (
    <Tap
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      onPress={onPress}
      style={[
        styles.choiceRow,
        row && { minHeight: 56, paddingVertical: 10, paddingHorizontal: 20 },
      ]}>
      <Box fill gap={4}>
        <Text variant={strong ? 'h3' : 't2'} weight={strong ? '600' : '500'}>
          {title}
        </Text>
        {subtitle && (
          <Text variant="cap" color="n600">
            {subtitle}
          </Text>
        )}
      </Box>
      <SwitchMark on={on} />
    </Tap>
  );
}

export function CheckRow({
  label,
  checked,
  onPress,
  count,
}: {
  label: string;
  checked: boolean;
  onPress: () => void;
  count?: number;
}) {
  return (
    <Tap
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onPress}
      style={styles.choiceRow}>
      <Checkbox checked={checked} />
      <Text dir="auto" style={{ flex: 1, textAlign: 'start' }}>
        {label}
      </Text>
      {count !== undefined && (
        <Text variant="cap" color="n600">
          {count}
        </Text>
      )}
    </Tap>
  );
}

type RadioRowProps = {
  label: string;
  sublabel?: string;
  dir?: 'ltr' | 'rtl';
  selected: boolean;
  onPress: () => void;
  leading?: ReactNode;
  radioFirst?: boolean;
};

export function RadioRow({
  label,
  sublabel,
  dir,
  selected,
  onPress,
  leading,
  radioFirst,
}: RadioRowProps) {
  return (
    <Tap
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={styles.choiceRow}>
      {radioFirst && <Radio selected={selected} />}
      {leading}
      <Box fill>
        <Text weight="500" dir={dir} lines={1}>
          {label}
        </Text>
        {sublabel && (
          <Text variant="cap" color="n600" dir={leading ? dir : undefined} lines={1}>
            {sublabel}
          </Text>
        )}
      </Box>
      {!radioFirst && <Radio selected={selected} />}
    </Tap>
  );
}

export function Stepper({
  value,
  min = 0,
  max = Infinity,
  onChange,
}: {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
}) {
  const { t } = useI18n();
  return (
    <View style={styles.stepper}>
      <Tap
        accessibilityLabel={t.decrease}
        disabled={value <= min}
        onPress={() => onChange(value - 1)}
        style={styles.stepperButton}>
        <Icon name="minus" size={20} color={value <= min ? 'n400' : 'n700'} />
      </Tap>
      <Text weight="700" center style={{ minWidth: 36 }}>
        {value}
      </Text>
      <Tap
        accessibilityLabel={t.increase}
        disabled={value >= max}
        onPress={() => onChange(value + 1)}
        style={styles.stepperButton}>
        <Icon name="plus" size={20} color={value >= max ? 'n400' : 'n700'} />
      </Tap>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.n300,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    maxWidth: '100%',
  },
  chipCompact: { minHeight: 36, paddingVertical: 4, paddingHorizontal: 12 },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.n100,
    borderRadius: 14,
    padding: 4,
    gap: 2,
  },
  segment: {
    flex: 1,
    minWidth: 0,
    minHeight: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  segmentSelected: { backgroundColor: colors.white, boxShadow: shadows.segment },
  tabs: { flexGrow: 0, flexShrink: 0, borderBottomWidth: 1, borderBottomColor: colors.n200 },
  tab: {
    minHeight: 44,
    paddingHorizontal: 10,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tabCount: { borderRadius: radius.pill, backgroundColor: colors.n100, paddingHorizontal: 6 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.n400,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.i600 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.n400,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switch: { width: 44, height: 26, borderRadius: 13, backgroundColor: colors.n300 },
  knob: {
    position: 'absolute',
    top: 3,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.white,
    boxShadow: '0px 1px 2px rgba(0,0,0,0.2)',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: colors.n300,
    borderRadius: 16,
    backgroundColor: colors.white,
  },
  choiceRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1.5,
    borderColor: colors.n300,
    borderRadius: radius.control,
    backgroundColor: colors.white,
    overflow: 'hidden',
  },
  stepperButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
