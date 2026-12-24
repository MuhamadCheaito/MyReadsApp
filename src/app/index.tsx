import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Pressable } from 'react-native';

import { Artwork } from '@/components/brand';
import { useI18n } from '@/i18n';
import { colors } from '@/theme/tokens';

const start = () => router.replace('/start');

export default function SplashRoute() {
  const { t } = useI18n();
  useEffect(() => {
    const timer = setTimeout(start, 2400);
    return () => clearTimeout(timer);
  }, []);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`MyReads. ${t.continue}`}
      onPress={start}
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.i900,
      }}>
      <StatusBar style="light" />
      <Artwork name="lockupOnDark" width={200} />
    </Pressable>
  );
}
