import { useLocalSearchParams, useSegments } from 'expo-router';
import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fmt, useI18n } from '@/i18n';
import type { CopyKey } from '@/i18n/en';
import { colors, shadows } from '@/theme/tokens';

import { Tap } from './button';
import { Icon } from './icon';
import { Text } from './text';

type ToastAction = { label: string; onPress: () => void };
type ToastState = { message: string; action?: ToastAction };
type ShowToast = (message: string, action?: ToastAction) => void;

const ToastContext = createContext<ShowToast>(() => {});

export const useToast = () => use(ToastContext);

/** Shows the confirmation named in the `toast` route param, once, when the screen opens. */
export function useRouteToast(values: Record<string, string | number> = {}, action?: ToastAction) {
  const { toast } = useLocalSearchParams<{ toast?: CopyKey }>();
  const { t } = useI18n();
  const show = useToast();
  const shown = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (toast && shown.current !== toast && t[toast]) show(fmt(t[toast], values), action);
    shown.current = toast;
  }, [toast, t, show, values, action]);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const insets = useSafeAreaInsets();
  const inTabs = useSegments()[0] === '(tabs)';

  const show = useCallback<ShowToast>((message, action) => {
    clearTimeout(timer.current);
    setToast({ message, action });
    timer.current = setTimeout(() => setToast(null), 4000);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const overlay = useMemo(() => {
    if (!toast) return null;
    return (
      <View
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={[styles.toast, { bottom: (inTabs ? 92 : 84) + insets.bottom }]}>
        <Icon name="checkCircle" size={20} tint={colors.success} />
        <Text color="white" style={{ flex: 1 }}>
          {toast.message}
        </Text>
        {toast.action && (
          <Tap
            onPress={() => {
              setToast(null);
              toast.action?.onPress();
            }}
            style={styles.action}>
            <Text weight="700" color="o300">
              {toast.action.label}
            </Text>
          </Tap>
        )}
      </View>
    );
  }, [toast, inTabs, insets.bottom]);

  return (
    <ToastContext value={show}>
      {children}
      {overlay}
    </ToastContext>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    start: 12,
    end: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
    paddingVertical: 6,
    paddingStart: 14,
    paddingEnd: 6,
    borderRadius: 14,
    backgroundColor: colors.i900,
    boxShadow: shadows.toast,
  },
  action: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 8 },
});
