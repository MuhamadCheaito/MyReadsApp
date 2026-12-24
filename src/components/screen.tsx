import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/theme/tokens';

import { BackButton } from './button';
import { Text } from './text';

/** Screen root: fills the safe area and keeps pinned actions above the keyboard. */
export function Screen({ children, topColor }: { children: ReactNode; topColor?: string }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[
        styles.screen,
        { paddingTop: insets.top, backgroundColor: topColor ?? colors.white },
      ]}>
      <View style={styles.content}>{children}</View>
    </KeyboardAvoidingView>
  );
}

type HeaderProps = {
  title?: string;
  titleDir?: 'auto' | 'ltr';
  onBack?: () => void;
  close?: boolean;
  border?: boolean;
  right?: ReactNode;
  /** Replaces the title, for example with a search field. */
  children?: ReactNode;
  tint?: string;
  style?: StyleProp<ViewStyle>;
};

export function Header({
  title,
  titleDir,
  onBack,
  close,
  border,
  right,
  children,
  tint,
  style,
}: HeaderProps) {
  return (
    <View style={[styles.header, border && styles.border, style]}>
      {onBack && <BackButton onPress={onBack} close={close} tint={tint} />}
      {children ?? (
        <View style={styles.titleBox}>
          {title !== undefined && (
            <Text
              variant="title"
              lines={1}
              dir={titleDir}
              accessibilityRole="header"
              style={{ textAlign: 'start' }}>
              {title}
            </Text>
          )}
        </View>
      )}
      {right}
    </View>
  );
}

type BodyProps = {
  children: ReactNode;
  px?: number;
  gap?: number;
  pt?: number;
  pb?: number;
  /** Center the content on screens with little of it, such as confirmations. */
  centered?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** The scrolling part of a screen. */
export function Body({ children, px, gap, pt, pb = 0, centered, style }: BodyProps) {
  return (
    <ScrollView
      style={styles.body}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        { paddingHorizontal: px, gap, paddingTop: pt, paddingBottom: pb },
        centered && { flexGrow: 1, justifyContent: 'center' },
        style,
      ]}>
      {children}
    </ScrollView>
  );
}

/** Bottom inset for screens that end with scrolling content instead of an action bar. */
export function BottomInset({ min = 0 }: { min?: number }) {
  const insets = useSafeAreaInsets();
  return <View style={{ height: Math.max(min, insets.bottom) }} />;
}

export function ActionBar({
  children,
  stack,
  style,
}: {
  children: ReactNode;
  stack?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.actionBar,
        stack ? styles.actionStack : styles.actionRow,
        { paddingBottom: Math.max(16, insets.bottom) },
        style,
      ]}>
      {children}
    </View>
  );
}

export function HScroll({
  children,
  gap = 12,
  style,
}: {
  children: ReactNode;
  gap?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <ScrollView
      horizontal
      style={{ flexGrow: 0, flexShrink: 0 }}
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[{ gap, paddingHorizontal: 20, paddingBottom: 4 }, style]}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flex: 1, backgroundColor: colors.white },
  header: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
  },
  border: { borderBottomWidth: 1, borderBottomColor: colors.n200 },
  titleBox: { flex: 1, minWidth: 0, paddingHorizontal: 4 },
  body: { flex: 1 },
  actionBar: {
    paddingTop: 12,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: colors.n200,
    backgroundColor: colors.white,
  },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'stretch' },
  actionStack: { gap: 4 },
});
