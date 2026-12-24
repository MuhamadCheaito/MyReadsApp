import { useLocalSearchParams } from 'expo-router';
import { type ReactNode, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '@/i18n';
import type { IconName } from '@/theme/icon-paths';
import { colors, radius, shadows } from '@/theme/tokens';

import { Box } from './box';
import { Button, IconButton, Tap } from './button';
import { DirectionRoot } from './direction';
import { Icon } from './icon';
import { ActionBar } from './screen';
import { Text } from './text';

/**
 * The sheet or dialog that a screen has open. A `sheet` route param opens one on arrival, which is
 * how the state gallery links straight to it.
 */
export function useOverlay<T extends string>() {
  const { sheet } = useLocalSearchParams<{ sheet?: string }>();
  const [overlay, setOverlay] = useState<T | null>((sheet as T | undefined) ?? null);
  return { overlay, open: setOverlay, close: () => setOverlay(null) };
}

/** One native modal per screen. Swapping its content avoids presenting two modals at once on iOS. */
export function Overlay({
  visible,
  onClose,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      onRequestClose={onClose}>
      <DirectionRoot>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.close}
            onPress={onClose}
            style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]}
          />
          {children}
        </KeyboardAvoidingView>
      </DirectionRoot>
    </Modal>
  );
}

type SheetProps = {
  title?: string;
  subtitle?: string;
  onClose?: () => void;
  headerAction?: ReactNode;
  /** Fixed content between the title and the scrolling part. */
  top?: ReactNode;
  footer?: ReactNode;
  footerStack?: boolean;
  gap?: number;
  center?: boolean;
  /** Share of the window height, for long lists. */
  tall?: boolean;
  children: ReactNode;
};

export function Sheet({
  title,
  subtitle,
  onClose,
  headerAction,
  top,
  footer,
  footerStack,
  gap = 0,
  center,
  tall,
  children,
}: SheetProps) {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  return (
    <View
      accessibilityViewIsModal
      style={[
        styles.sheet,
        { maxHeight: height - insets.top - 24 },
        tall && { height: height * 0.8 },
      ]}>
      <View style={styles.grabber} />
      {title && (
        <View style={styles.sheetHeader}>
          <Box fill>
            <Text variant="h3" dir="auto" accessibilityRole="header" style={{ textAlign: 'start' }}>
              {title}
            </Text>
            {subtitle && (
              <Text variant="cap" color="n600" dir="auto" lines={2} style={{ textAlign: 'start' }}>
                {subtitle}
              </Text>
            )}
          </Box>
          {headerAction}
          {onClose && <IconButton icon="x" label={t.close} onPress={onClose} />}
        </View>
      )}
      {top}
      <ScrollView
        style={{ flexGrow: 0, flexShrink: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          gap,
          paddingHorizontal: 20,
          paddingTop: title ? 0 : 8,
          paddingBottom: footer ? 20 : Math.max(20, insets.bottom),
          alignItems: center ? 'center' : undefined,
        }}>
        {children}
      </ScrollView>
      {footer && <ActionBar stack={footerStack}>{footer}</ActionBar>}
    </View>
  );
}

/** Icon-and-label command inside an options sheet. */
export function SheetAction({
  icon,
  label,
  onPress,
  danger,
  flip,
  trailing,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  danger?: boolean;
  flip?: boolean;
  trailing?: ReactNode;
}) {
  return (
    <Tap onPress={onPress} style={styles.action}>
      <Icon name={icon} color={danger ? 'red700' : 'ink'} flip={flip} />
      <Text variant="t1" color={danger ? 'red700' : 'ink'} style={{ flex: 1 }}>
        {label}
      </Text>
      {trailing}
    </Tap>
  );
}

type DialogProps = {
  title: string;
  body?: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
  cancelLabel?: string;
  confirmLabel: string;
  confirmVariant?: 'primary' | 'danger' | 'dangerStrong';
  regular?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function Dialog({
  title,
  body,
  icon,
  children,
  cancelLabel,
  confirmLabel,
  confirmVariant = 'dangerStrong',
  regular,
  onCancel,
  onConfirm,
}: DialogProps) {
  const { t } = useI18n();
  return (
    <View pointerEvents="box-none" style={styles.dialogArea}>
      <View accessibilityViewIsModal accessibilityRole="alert" style={styles.dialog}>
        {icon}
        <Text variant="h3" accessibilityRole="header">
          {title}
        </Text>
        {typeof body === 'string' ? <Text color="n600">{body}</Text> : body}
        {children}
        <View style={styles.dialogActions}>
          <Button
            variant="secondary"
            compact={!regular}
            label={cancelLabel ?? t.cancel}
            onPress={onCancel}
            style={styles.dialogButton}
          />
          <Button
            variant={confirmVariant}
            compact={!regular}
            label={confirmLabel}
            onPress={onConfirm}
            style={styles.dialogButton}
          />
        </View>
      </View>
    </View>
  );
}

export const sheetPadding: StyleProp<ViewStyle> = { paddingHorizontal: 20, paddingBottom: 8 };

const styles = StyleSheet.create({
  sheet: {
    marginTop: 'auto',
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    boxShadow: shadows.sheet,
    overflow: 'hidden',
  },
  grabber: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.n300,
    marginTop: 8,
    marginBottom: 4,
    alignSelf: 'center',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 52,
    paddingVertical: 4,
    paddingStart: 20,
    paddingEnd: 8,
  },
  action: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 },
  dialogArea: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  dialog: {
    backgroundColor: colors.white,
    borderRadius: 22,
    paddingTop: 24,
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 12,
    boxShadow: shadows.dialog,
  },
  dialogActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 8 },
  dialogButton: { flexGrow: 1, flexShrink: 1, flexBasis: 112 },
});
