import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Box } from '@/components/box';
import { Artwork } from '@/components/brand';
import { Button, IconButton, Tap } from '@/components/button';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { useI18n } from '@/i18n';
import { usePreferences } from '@/store/preferences';
import { colors, shadows } from '@/theme/tokens';
import type { Lang } from '@/types';

const languages: { value: Lang; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'ar', label: 'العربية' },
];

function LanguageToggle() {
  const { t, lang } = useI18n();
  const setLang = usePreferences((state) => state.setLang);
  return (
    <View accessibilityLabel={t.changeLang} style={styles.toggle}>
      {languages.map(({ value, label }) => (
        <Tap
          key={value}
          accessibilityState={{ selected: lang === value }}
          onPress={() => setLang(value)}
          style={[styles.toggleOption, lang === value && styles.toggleSelected]}>
          <Text variant="label" color={lang === value ? 'ink' : 'n600'}>
            {label}
          </Text>
        </Tap>
      ))}
    </View>
  );
}

export default function StartScreen() {
  const { t, fmt } = useI18n();
  const { step } = useLocalSearchParams<{ step?: string }>();
  const [index, setIndex] = useState(step ? Number(step) - 1 : 0);
  const slides = [
    { art: 'discover', title: t.ob1t, body: t.ob1b },
    { art: 'track', title: t.ob2t, body: t.ob2b },
    { art: 'connect', title: t.ob3t, body: t.ob3b },
  ] as const;
  const slide = slides[index];
  const next = () => setIndex((index + 1) % slides.length);

  return (
    <Screen>
      <Header style={{ paddingHorizontal: 16, gap: 8 }} right={<LanguageToggle />}>
        <Box fill>
          <Artwork name="mark" width={40} label="MyReads" />
        </Box>
      </Header>
      <Body px={20} centered>
        <Tap accessibilityLabel={t.next} onPress={next} style={{ alignItems: 'center' }}>
          <Artwork name={slide.art} width="100%" maxWidth={340} />
        </Tap>
        <Box gap={8} px={4} pt={12} pb={8}>
          <Text variant="h1" center accessibilityRole="header">
            {slide.title}
          </Text>
          <Text color="n600" center>
            {slide.body}
          </Text>
        </Box>
      </Body>
      <Box row justify="center" gap={4}>
        <IconButton
          icon="chevL"
          size={20}
          flip
          label={t.back}
          disabled={index === 0}
          onPress={() => setIndex(index - 1)}
        />
        {slides.map((item, position) => (
          <Tap
            key={item.art}
            accessibilityLabel={fmt(t.stepOf, { a: position + 1, b: slides.length })}
            accessibilityState={{ selected: position === index }}
            onPress={() => setIndex(position)}
            style={styles.dotTarget}>
            <View style={[styles.dot, position === index && styles.dotSelected]} />
          </Tap>
        ))}
        <IconButton icon="chevR" size={20} flip label={t.next} onPress={next} />
      </Box>
      <ActionBar stack style={styles.actions}>
        <Button
          label={t.getStarted}
          trailingIcon="arrowR"
          onPress={() => router.push('/sign-up')}
        />
        <Button
          variant="tertiary"
          label={t.haveAccountCta}
          onPress={() => router.push('/sign-in')}
        />
      </ActionBar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  toggle: {
    flexDirection: 'row',
    gap: 2,
    padding: 3,
    borderRadius: 999,
    backgroundColor: colors.n100,
  },
  toggleOption: {
    minHeight: 38,
    minWidth: 44,
    paddingHorizontal: 14,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleSelected: { backgroundColor: colors.white, boxShadow: shadows.segment },
  dotTarget: { width: 24, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.i200 },
  dotSelected: { width: 24, backgroundColor: colors.o500 },
  actions: { borderTopWidth: 0, paddingTop: 0, paddingHorizontal: 24, gap: 0 },
});
