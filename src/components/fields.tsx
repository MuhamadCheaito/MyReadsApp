import { type ReactNode, useState } from 'react';
import {
  type StyleProp,
  StyleSheet,
  TextInput,
  type TextInputProps,
  View,
  type ViewStyle,
} from 'react-native';

import { useI18n } from '@/i18n';
import { autoDirection, isArabic } from '@/lib/text-direction';
import { usePreferences } from '@/store/preferences';
import type { IconName } from '@/theme/icon-paths';
import { type ColorName, colors, fontFamily, radius } from '@/theme/tokens';

import { IconButton, Tap } from './button';
import { Icon } from './icon';
import { Text } from './text';

export function HelpText({
  children,
  icon,
  tone = 'muted',
  style,
}: {
  children: string;
  icon?: IconName;
  tone?: 'muted' | 'error' | 'success' | 'warn';
  style?: StyleProp<ViewStyle>;
}) {
  const color: ColorName = {
    muted: 'n600',
    error: 'red700',
    success: 'green700',
    warn: 'amber800',
  }[tone] as ColorName;
  return (
    <View accessibilityRole={tone === 'error' ? 'alert' : undefined} style={[styles.help, style]}>
      {icon && <Icon name={icon} size={16} color={color} />}
      <Text variant="cap" color={color} style={{ flexShrink: 1 }}>
        {children}
      </Text>
    </View>
  );
}

type FieldProps = {
  label: string;
  optional?: boolean;
  error?: string | false;
  help?: string;
  helpIcon?: IconName;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Persistent label, control, then error and helper text. */
export function Field({ label, optional, error, help, helpIcon, children, style }: FieldProps) {
  const { t } = useI18n();
  return (
    <View style={[{ gap: 6 }, style]}>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        <Text variant="label">{label}</Text>
        {optional && (
          <Text variant="label" weight="400" color="n500">
            {t.optional}
          </Text>
        )}
      </View>
      {children}
      {!!error && (
        <HelpText icon="alert" tone="error">
          {error}
        </HelpText>
      )}
      {help && <HelpText icon={helpIcon}>{help}</HelpText>}
    </View>
  );
}

type InputProps = Omit<TextInputProps, 'style'> & {
  /** Addresses, codes and numbers stay left to right in Arabic. */
  ltr?: boolean;
  serif?: boolean;
  size?: number;
  weight?: '400' | '700' | '800';
  inputStyle?: TextInputProps['style'];
};

/** Unstyled text input that picks its typeface and direction from its own content. */
function RawInput({
  ltr,
  serif,
  size = 15,
  weight = '400',
  inputStyle,
  defaultValue = '',
  onChangeText,
  ...rest
}: InputProps) {
  const { rtl } = useI18n();
  const scale = usePreferences((state) => state.textScale);
  const [text, setText] = useState(defaultValue);
  const shown = text || rest.placeholder || '';
  const uiDirection = rtl ? 'rtl' : 'ltr';
  const direction = text ? (ltr ? 'ltr' : autoDirection(text, uiDirection)) : uiDirection;
  return (
    <TextInput
      placeholderTextColor={colors.n500}
      maxFontSizeMultiplier={1.4}
      {...rest}
      value={text}
      onChangeText={(value) => {
        setText(value);
        onChangeText?.(value);
      }}
      style={[
        {
          color: colors.ink,
          fontFamily: serif
            ? fontFamily.serif(weight)
            : isArabic(shown)
              ? fontFamily.arabic(weight)
              : fontFamily.latin(weight),
          fontSize: size * scale,
          textAlign: direction === uiDirection ? 'start' : 'end',
          writingDirection: direction,
        },
        inputStyle,
      ]}
    />
  );
}

type TextFieldInputProps = InputProps & {
  icon?: IconName;
  prefix?: string;
  suffix?: string;
  invalid?: boolean;
  password?: boolean;
  boxStyle?: StyleProp<ViewStyle>;
};

export function Input({
  icon,
  prefix,
  suffix,
  invalid,
  password,
  boxStyle,
  onFocus,
  onBlur,
  ...input
}: TextFieldInputProps) {
  const { t } = useI18n();
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  return (
    <View style={[styles.input, focused && styles.focused, invalid && styles.invalid, boxStyle]}>
      {icon && <Icon name={icon} size={20} color="n500" />}
      {prefix && <Text color="n500">{prefix}</Text>}
      <RawInput
        {...input}
        secureTextEntry={password && !visible}
        autoCapitalize={input.ltr ? 'none' : input.autoCapitalize}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        inputStyle={[styles.inputText, input.inputStyle]}
      />
      {suffix && <Text color="n500">{suffix}</Text>}
      {password && (
        <IconButton
          icon={visible ? 'eyeOff' : 'eye'}
          size={20}
          color="n500"
          label={visible ? t.hidePw : t.showPw}
          onPress={() => setVisible(!visible)}
          style={{ marginEnd: -10 }}
        />
      )}
    </View>
  );
}

export function TextArea({
  rows = 4,
  count,
  invalid,
  inputStyle,
  ...input
}: InputProps & { rows?: number; count?: string; invalid?: boolean }) {
  const scale = usePreferences((state) => state.textScale);
  return (
    <View style={[styles.textArea, invalid && styles.invalid]}>
      <RawInput
        {...input}
        multiline
        inputStyle={[
          {
            minHeight: rows * 22 * scale,
            lineHeight: (input.serif ? 28 : 22) * scale,
            padding: 0,
            textAlignVertical: 'top',
          },
          styles.webReset,
          inputStyle,
        ]}
      />
      {count && (
        <Text variant="cap" color="n500" style={{ textAlign: 'end' }}>
          {count}
        </Text>
      )}
    </View>
  );
}

type SearchFieldProps = InputProps & {
  /** Shows a button that looks like the field and opens the search screen. */
  onPress?: () => void;
  value?: string;
  onClear?: () => void;
  icon?: boolean;
};

export function SearchField({ onPress, value, onClear, icon = true, ...input }: SearchFieldProps) {
  const { t } = useI18n();
  if (onPress) {
    return (
      <Tap onPress={onPress} accessibilityLabel={value ?? input.placeholder} style={styles.search}>
        <Icon name="search" size={20} color="n600" />
        <Text
          variant={value ? 't1' : 't2'}
          color={value ? 'ink' : 'n600'}
          dir="auto"
          lines={1}
          style={{ flex: 1, textAlign: 'start' }}>
          {value ?? input.placeholder}
        </Text>
      </Tap>
    );
  }
  return (
    <View style={styles.search}>
      {icon && <Icon name="search" size={20} color="n600" />}
      <RawInput
        returnKeyType="search"
        {...input}
        inputStyle={[styles.inputText, { minHeight: 42 }]}
      />
      {onClear && <IconButton icon="x" size={20} label={t.clear} onPress={onClear} />}
    </View>
  );
}

const styles = StyleSheet.create({
  help: { flexDirection: 'row', gap: 4, alignItems: 'flex-start' },
  input: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: colors.n300,
    borderRadius: radius.control,
    backgroundColor: colors.white,
  },
  focused: { borderColor: colors.i500, boxShadow: `0px 0px 0px 3px ${colors.i100}` },
  invalid: { borderColor: colors.red600 },
  // The box draws the focus ring, so the browser outline is turned off on web.
  webReset: { outlineStyle: 'solid', outlineWidth: 0 },
  inputText: {
    flex: 1,
    minWidth: 0,
    minHeight: 46,
    padding: 0,
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  textArea: {
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: colors.n300,
    borderRadius: radius.control,
    backgroundColor: colors.white,
  },
  search: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingStart: 14,
    paddingEnd: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.n100,
  },
});
