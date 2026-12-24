/** Design tokens from the MyReads UI kit (v3, orange + deep indigo). */
export const colors = {
  white: '#FFFFFF',
  o500: '#FF914D',
  oPressed: '#F27A2E',
  o50: '#FFF6EE',
  o100: '#FFE8D6',
  o200: '#FFD9BF',
  o300: '#FFC39C',
  o600: '#C2530F',
  o700: '#B34A0B',
  o800: '#8A390A',
  i900: '#1F1B4D',
  i800: '#2A2666',
  i700: '#3B3486',
  i600: '#4A43B0',
  i500: '#5B54C9',
  i300: '#B9B4EE',
  i200: '#CFCBF5',
  i100: '#E7E5FB',
  i50: '#F4F3FD',
  ink: '#1C1940',
  n700: '#3F3C5A',
  n600: '#575472',
  n500: '#6F6C88',
  n400: '#A3A0B8',
  n300: '#D4D2E1',
  n200: '#E7E6F0',
  n100: '#F1F0F7',
  n50: '#F8F7FC',
  red700: '#B91C1C',
  red600: '#DC2626',
  red100: '#FEE2E2',
  red50: '#FEF2F2',
  indigoTint: '#ECEBFB',
  green700: '#1B6B47',
  greenBorder: '#CDE9DA',
  green50: '#E7F5EE',
  amber800: '#7A4100',
  amber50: '#FFF4E5',
  unread: '#E0671F',
  unreadRow: '#FFFAF5',
  success: '#7ED3A6',
  scrim: 'rgba(20,17,46,0.5)',
} as const;

export type ColorName = keyof typeof colors;

export const radius = {
  control: 14,
  compact: 12,
  card: 18,
  hero: 20,
  sheet: 24,
  pill: 999,
} as const;

export const shadows = {
  cover: '0px 1px 2px rgba(31,27,77,0.16), 0px 6px 14px rgba(31,27,77,0.14)',
  segment: '0px 1px 3px rgba(31,27,77,0.14)',
  fab: '0px 0px 0px 5px #FFFFFF, 0px 8px 16px rgba(255,145,77,0.38)',
  sheet: '0px -8px 24px rgba(20,17,46,0.16)',
  dialog: '0px 12px 32px rgba(17,24,39,0.2)',
  toast: '0px 8px 20px rgba(17,24,39,0.24)',
} as const;

/** [fontSize, lineHeight, Arabic lineHeight, weight, letterSpacing] */
export const typography = {
  h1: [24, 32, 38, '700', -0.24],
  h2: [20, 28, 32, '700', -0.2],
  h3: [16, 22, 26, '600', 0],
  t1: [16, 24, 28, '400', 0],
  t2: [14, 20, 23, '400', 0],
  title: [18, 24, 28, '600', 0],
  label: [13, 18, 20, '600', 0],
  cap: [12, 16, 19, '400', 0],
  overline: [12, 16, 19, '700', 0.48],
  button: [15, 20, 22, '600', 0],
  buttonCompact: [14, 20, 22, '600', 0],
  quote: [18, 28, 30, '400', 0],
  quoteLarge: [22, 34, 36, '400', 0],
} as const;

export type TextVariant = keyof typeof typography;
export type Weight = '400' | '500' | '600' | '700' | '800';

const suffix: Record<Weight, string> = {
  '400': '400Regular',
  '500': '500Medium',
  '600': '600SemiBold',
  '700': '700Bold',
  '800': '800ExtraBold',
};

export const fontFamily = {
  latin: (weight: Weight) => `Outfit_${suffix[weight]}`,
  arabic: (weight: Weight) => `Cairo_${suffix[weight]}`,
  serif: (weight: Weight) => (weight >= '600' ? 'Amiri_700Bold' : 'Amiri_400Regular'),
};
