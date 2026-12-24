import type { ReactNode } from 'react';
import { Text as RNText, type StyleProp, type TextProps, type TextStyle } from 'react-native';

import { useI18n } from '@/i18n';
import {
  autoDirection,
  type Direction,
  isArabic,
  isolate,
  splitScripts,
} from '@/lib/text-direction';
import { usePreferences } from '@/store/preferences';
import {
  type ColorName,
  colors,
  fontFamily,
  type TextVariant,
  typography,
  type Weight,
} from '@/theme/tokens';

export type AppTextProps = Omit<TextProps, 'style' | 'children'> & {
  children?: ReactNode;
  variant?: TextVariant;
  weight?: Weight;
  color?: ColorName;
  /** Raw color for fixture-driven surfaces such as covers and club headers. */
  tint?: string;
  center?: boolean;
  serif?: boolean;
  /**
   * Direction of the content when it differs from the interface: a book's own language, or `auto`
   * for text written by readers. Leave it out for interface copy.
   */
  dir?: Direction | 'auto';
  lines?: number;
  style?: StyleProp<TextStyle>;
};

const flatten = (node: ReactNode): string =>
  typeof node === 'string' || typeof node === 'number'
    ? String(node)
    : Array.isArray(node)
      ? node.map(flatten).join('')
      : '';

export function Text({
  children,
  variant = 't2',
  weight,
  color,
  tint,
  center,
  serif,
  dir,
  lines,
  style,
  ...rest
}: AppTextProps) {
  const { rtl } = useI18n();
  const scale = usePreferences((state) => state.textScale);
  const [size, line, arabicLine, baseWeight, spacing] = typography[variant];
  const isQuote = variant === 'quote' || variant === 'quoteLarge';
  const useSerif = serif || isQuote;
  let finalWeight: Weight = weight ?? baseWeight;
  if (rtl && !useSerif && finalWeight === '600') finalWeight = '700';

  const uiDirection: Direction = rtl ? 'rtl' : 'ltr';
  const plain = flatten(children);
  const direction = dir === 'auto' ? autoDirection(plain, uiDirection) : (dir ?? uiDirection);

  const family = (arabic: boolean) =>
    useSerif
      ? fontFamily.serif(finalWeight)
      : arabic
        ? fontFamily.arabic(finalWeight)
        : fontFamily.latin(finalWeight);

  /** Mixed-script strings render as nested runs so that each script keeps its own typeface. */
  const render = (node: ReactNode): ReactNode => {
    if (typeof node === 'number') return node;
    if (Array.isArray(node)) return node.map((child) => render(child));
    if (typeof node !== 'string' || useSerif || !isArabic(node)) return node;
    return splitScripts(node).map((run, index) => (
      <RNText key={index} style={{ fontFamily: family(run.arabic) }}>
        {run.text}
      </RNText>
    ));
  };

  return (
    <RNText
      maxFontSizeMultiplier={1.4}
      numberOfLines={lines}
      {...rest}
      style={[
        {
          color: tint ?? colors[color ?? 'ink'],
          fontFamily: family(false),
          fontSize: (rtl && variant === 'overline' ? 13 : size) * scale,
          lineHeight: (rtl ? arabicLine : line) * scale,
          letterSpacing: rtl ? 0 : spacing,
          textAlign: center ? 'center' : direction === uiDirection ? 'start' : 'end',
          writingDirection: direction,
          textTransform: variant === 'overline' && !rtl ? 'uppercase' : undefined,
        },
        style,
      ]}>
      {render(children)}
    </RNText>
  );
}

/** Text nested inside another `Text`: it changes only weight and color. */
export function Span({
  children,
  weight = '600',
  color,
}: {
  children: string;
  weight?: Weight;
  color?: ColorName;
}) {
  const { rtl } = useI18n();
  const finalWeight: Weight = rtl && weight === '600' ? '700' : weight;
  return splitScripts(isolate(children, rtl)).map((run, index) => (
    <RNText
      key={index}
      style={[
        {
          fontFamily: run.arabic ? fontFamily.arabic(finalWeight) : fontFamily.latin(finalWeight),
        },
        color && { color: colors[color] },
      ]}>
      {run.text}
    </RNText>
  ));
}
