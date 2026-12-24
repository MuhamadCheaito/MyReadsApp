import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { me } from '@/fixtures/people';
import { useI18n } from '@/i18n';
import { colors } from '@/theme/tokens';

import { Tap } from './button';
import { Avatar } from './display';

/** Avatar at the top of every tab. It opens Profile, which has no tab of its own. */
export function ProfileButton() {
  const { t } = useI18n();
  return (
    <Tap
      accessibilityLabel={t.profile}
      onPress={() => router.push('/profile')}
      style={styles.target}>
      <View style={styles.ring}>
        <Avatar initials={me.initials} color={me.color} size={34} />
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  target: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  ring: { padding: 2, borderWidth: 1.5, borderColor: colors.i200, borderRadius: 22 },
});
