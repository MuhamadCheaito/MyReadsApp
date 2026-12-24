import { useGlobalSearchParams } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '@/i18n';
import type { IconName } from '@/theme/icon-paths';
import { colors, shadows } from '@/theme/tokens';

import { Tap } from './button';
import { Icon } from './icon';
import { Overlay } from './overlay';
import { BookSheets, type BookSheetName } from './sheets/book-sheets';
import { QuickAddSheet } from './sheets/quick-add-sheet';
import { Text } from './text';

type TabRoute = 'home' | 'discover' | 'library' | 'clubs';

export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const { t, rtl } = useI18n();
  const insets = useSafeAreaInsets();
  const { sheet } = useGlobalSearchParams<{ sheet?: string }>();
  const [overlay, setOverlay] = useState<'quickAdd' | BookSheetName | null>(
    sheet === 'quickAdd' ? 'quickAdd' : null,
  );
  const [bookId, setBookId] = useState('b1');
  const active = state.routes[state.index].name;
  const close = () => setOverlay(null);

  const renderTab = (name: TabRoute, icon: IconName, label: string) => {
    const selected = active === name;
    return (
      <Tap
        accessibilityRole="tab"
        accessibilityLabel={label}
        accessibilityState={{ selected }}
        onPress={() => {
          const route = state.routes.find((item) => item.name === name);
          if (route) navigateToTab(route.key);
        }}
        style={styles.tab}>
        <View style={[styles.pill, selected && { backgroundColor: colors.o100 }]}>
          <Icon name={icon} color={selected ? 'i900' : 'n600'} />
        </View>
        <Text
          weight={selected ? (rtl ? '800' : '700') : rtl ? '600' : '500'}
          color={selected ? 'i900' : 'n600'}
          center
          lines={1}
          maxFontSizeMultiplier={1.2}
          style={{ fontSize: rtl ? 12 : 11, lineHeight: rtl ? 18 : 14 }}>
          {label}
        </Text>
      </Tap>
    );
  };

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { height: 64 + insets.bottom, paddingBottom: insets.bottom }]}>
      {renderTab('home', 'home', t.navHome)}
      {renderTab('discover', 'compass', t.navDiscover)}
      <Tap accessibilityLabel={t.qaOpen} onPress={() => setOverlay('quickAdd')} style={styles.add}>
        <View style={styles.fab}>
          <Icon name="plus" size={26} strokeWidth={2.4} color="i900" />
        </View>
      </Tap>
      {renderTab('library', 'library', t.navLibrary)}
      {renderTab('clubs', 'users', t.navClubs)}
      <Overlay visible={!!overlay} onClose={close}>
        {overlay === 'quickAdd' ? (
          <QuickAddSheet
            onClose={close}
            onUpdateProgress={(id) => {
              setBookId(id);
              setOverlay('progress');
            }}
          />
        ) : (
          <BookSheets name={overlay} bookId={bookId} open={setOverlay} close={close} />
        )}
      </Overlay>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    paddingHorizontal: 4,
    borderTopWidth: 1,
    borderTopColor: colors.n200,
    backgroundColor: colors.white,
  },
  tab: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 2 },
  pill: {
    width: 52,
    height: 30,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  add: { width: 68, alignItems: 'center' },
  fab: {
    width: 56,
    height: 56,
    marginTop: -18,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.o500,
    boxShadow: shadows.fab,
  },
});
