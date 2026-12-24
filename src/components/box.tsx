import { View, type ViewProps, type ViewStyle } from 'react-native';

import { type ColorName, colors } from '@/theme/tokens';

export type BoxProps = ViewProps & {
  row?: boolean;
  /** Share the free space in a row and allow the content to shrink. */
  fill?: boolean;
  wrap?: boolean;
  gap?: number;
  p?: number;
  px?: number;
  py?: number;
  pt?: number;
  pb?: number;
  mt?: number;
  align?: ViewStyle['alignItems'];
  justify?: ViewStyle['justifyContent'];
  self?: ViewStyle['alignSelf'];
  bg?: ColorName;
};

/** Flex container with the spacing shorthands the design repeats everywhere. Rows center by default. */
export function Box({
  row,
  fill,
  wrap,
  gap,
  p,
  px,
  py,
  pt,
  pb,
  mt,
  align,
  justify,
  self,
  bg,
  style,
  ...rest
}: BoxProps) {
  return (
    <View
      {...rest}
      style={[
        row && { flexDirection: 'row' },
        fill && { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 },
        {
          alignItems: align ?? (row ? 'center' : undefined),
          justifyContent: justify,
          alignSelf: self,
          flexWrap: wrap ? 'wrap' : undefined,
          gap,
          padding: p,
          paddingHorizontal: px,
          paddingVertical: py,
          paddingTop: pt,
          paddingBottom: pb,
          marginTop: mt,
          backgroundColor: bg && colors[bg],
        },
        style,
      ]}
    />
  );
}
