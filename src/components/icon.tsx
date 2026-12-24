import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useI18n } from '@/i18n';
import { type IconName, iconPaths } from '@/theme/icon-paths';
import { type ColorName, colors } from '@/theme/tokens';

type IconProps = {
  name: IconName;
  size?: number;
  color?: ColorName;
  tint?: string;
  strokeWidth?: number;
  /** Mirror in Arabic. Use it for arrows and other icons that point along the reading direction. */
  flip?: boolean;
  fill?: string;
};

export function Icon({
  name,
  size = 24,
  color = 'n700',
  tint,
  strokeWidth,
  flip,
  fill,
}: IconProps) {
  const { rtl } = useI18n();
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={[{ flexShrink: 0 }, flip && rtl && { transform: [{ scaleX: -1 }] }]}>
      <Path
        d={iconPaths[name]}
        fill={fill ?? 'none'}
        stroke={tint ?? colors[color]}
        strokeWidth={strokeWidth ?? (size <= 16 ? 2 : size >= 32 ? 1.6 : 1.8)}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export const ChevronEnd = ({ color = 'n500' }: { color?: ColorName }) => (
  <Icon name="chevR" size={20} color={color} flip />
);

export function Star({ filled = true, size = 14 }: { filled?: boolean; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={iconPaths.star}
        fill={filled ? colors.o500 : colors.n200}
        stroke={filled ? colors.oPressed : colors.n300}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function Stars({ value, size, label }: { value: number; size?: number; label?: string }) {
  return (
    <View
      accessible={!!label}
      accessibilityRole="image"
      accessibilityLabel={label}
      style={{ flexDirection: 'row', gap: 1, alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} filled={n <= Math.round(value)} size={size} />
      ))}
    </View>
  );
}

export function QuoteMark({ mirrored }: { mirrored?: boolean }) {
  return (
    <Svg
      width={28}
      height={20}
      viewBox="0 0 28 20"
      style={[{ alignSelf: 'flex-start' }, mirrored && { transform: [{ scaleX: -1 }] }]}>
      <Path
        fill={colors.o500}
        d="M0 20V11C0 4.5 3.5.8 10 0l1 3C7.5 4 6 6.5 6 9h5v11zM16 20V11c0-6.500 3.500-10.200 10-11l1 3c-3.500 1-5 3.500-5 6h5v11z"
      />
    </Svg>
  );
}

export const GoogleLogo = ({ size = 20 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Path
      fill="#FFC107"
      d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.900 20-20c0-1.300-.1-2.400-.4-3.500z"
    />
    <Path
      fill="#FF3D00"
      d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
    />
    <Path
      fill="#4CAF50"
      d="M24 44c5.2 0 9.900-2 13.400-5.200l-6.200-5.200C29.2 35.1 26.7 36 24 36c-5.200 0-9.600-3.300-11.300-8l-6.500 5C9.5 39.6 16.2 44 24 44z"
    />
    <Path
      fill="#1976D2"
      d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.200 4.200-4.100 5.600l6.200 5.200C37 39.2 44 34 44 24c0-1.300-.1-2.400-.4-3.500z"
    />
  </Svg>
);

export const FacebookLogo = ({ size = 20 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      fill="#1877F2"
      d="M24 12a12 12 0 1 0-13.9 11.9v-8.400H7.1V12h3V9.4c0-3 1.8-4.700 4.500-4.700 1.300 0 2.700.2 2.700.2v3h-1.500c-1.500 0-2 .9-2 1.900V12h3.400l-.5 3.500h-2.900v8.400A12 12 0 0 0 24 12z"
    />
  </Svg>
);
