import { Image } from 'expo-image';
import { useState } from 'react';
import { type StyleProp, StyleSheet, Text as RNText, View, type ViewStyle } from 'react-native';

import { fontFamily, shadows } from '@/theme/tokens';
import type { CoverArt } from '@/types';

import { directionProps } from './direction';

/** What a cover needs to draw itself. Submitted books that are not in the catalog use it directly. */
export type CoverBook = {
  title: string;
  author?: string;
  coverUrl?: string;
  cover: CoverArt;
  rtl: boolean;
};

type CoverSize = 'xs' | 's' | 'm' | 'l' | 'fluid';

const sizes = {
  xs: { width: 40, title: 0, author: 0, pad: [0, 0, 0] },
  s: { width: 52, title: 8, author: 0, pad: [6, 5, 9] },
  m: { width: 96, title: 13, author: 9, pad: [10, 11, 15] },
  l: { width: 128, title: 18, author: 11, pad: [14, 14, 20] },
  fluid: { width: undefined, title: 15, author: 10, pad: [14, 14, 20] },
} as const;

type BookCoverProps = {
  book: CoverBook;
  size?: CoverSize;
  width?: number;
  titleSize?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * A book's cover at a fixed 2:3 ratio. The bundled placeholder is always drawn first and the image
 * from `coverUrl` covers it once loaded, so a missing address, a slow connection and a failed
 * request all look the same. Arabic books bind on the right.
 */
export function BookCover({ book, size = 's', width, titleSize, style }: BookCoverProps) {
  const spec = sizes[size];
  const { cover, rtl } = book;
  const [vertical, outer, spine] = spec.pad;
  const drawnWidth = width ?? spec.width;
  const uri = book.coverUrl;
  // Remembering which address failed lets a reused row try again when its book changes.
  const [failedUri, setFailedUri] = useState<string>();
  // Pinned so that left and right stay physical inside Arabic screens.
  const pinned = directionProps('ltr');
  return (
    <View
      {...pinned}
      accessible
      accessibilityRole="image"
      accessibilityLabel={book.title}
      style={[
        pinned.style,
        styles.cover,
        rtl ? styles.boundRight : styles.boundLeft,
        {
          width: drawnWidth ?? '100%',
          backgroundColor: cover.bg,
          paddingVertical: vertical,
          paddingLeft: rtl ? outer : spine,
          paddingRight: rtl ? spine : outer,
        },
        style,
      ]}>
      <PlaceholderArt
        book={book}
        titleSize={titleSize ?? spec.title}
        authorSize={titleSize ? 0 : spec.author}
      />
      {uri && uri !== failedUri && (
        <Image
          source={uri}
          recyclingKey={uri}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={150}
          accessible={false}
          onError={() => setFailedUri(uri)}
          style={StyleSheet.absoluteFill}
        />
      )}
    </View>
  );
}

/** The bundled placeholder: the design's typographic cover, drawn from the fixture's colors and motif. */
function PlaceholderArt({
  book,
  titleSize,
  authorSize,
}: {
  book: CoverBook;
  titleSize: number;
  authorSize: number;
}) {
  const { cover, rtl } = book;
  const align = {
    textAlign: rtl ? 'right' : 'left',
    writingDirection: rtl ? 'rtl' : 'ltr',
  } as const;
  return (
    <>
      <View style={[styles.spine, rtl ? { right: 0 } : { left: 0 }]} />
      {cover.motif === 'circle' && <View style={styles.circle} />}
      {cover.motif === 'band' && <View style={styles.band} />}
      {cover.motif === 'frame' && <View style={styles.frame} />}
      {titleSize > 0 && (
        <RNText
          allowFontScaling={false}
          numberOfLines={5}
          style={[
            align,
            {
              color: cover.fg,
              fontFamily: fontFamily.serif('700'),
              fontSize: titleSize,
              lineHeight: titleSize * 1.25,
            },
          ]}>
          {book.title}
        </RNText>
      )}
      {authorSize > 0 && !!book.author && (
        <RNText
          allowFontScaling={false}
          numberOfLines={2}
          style={[
            align,
            {
              color: cover.fg,
              opacity: 0.9,
              fontFamily: fontFamily.serif('400'),
              fontSize: authorSize,
              lineHeight: authorSize * 1.4,
            },
          ]}>
          {book.author}
        </RNText>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  cover: {
    aspectRatio: 2 / 3,
    overflow: 'hidden',
    justifyContent: 'space-between',
    flexShrink: 0,
    boxShadow: shadows.cover,
  },
  boundLeft: {
    borderTopLeftRadius: 3,
    borderBottomLeftRadius: 3,
    borderTopRightRadius: 7,
    borderBottomRightRadius: 7,
  },
  boundRight: {
    borderTopLeftRadius: 7,
    borderBottomLeftRadius: 7,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
  },
  spine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: '6%',
    backgroundColor: 'rgba(0,0,0,0.16)',
  },
  circle: {
    position: 'absolute',
    width: '90%',
    aspectRatio: 1,
    borderRadius: 999,
    right: '-30%',
    bottom: '-18%',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  band: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '56%',
    height: '12%',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  frame: {
    position: 'absolute',
    top: '7%',
    bottom: '7%',
    left: '7%',
    right: '7%',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
    borderRadius: 2,
  },
});
