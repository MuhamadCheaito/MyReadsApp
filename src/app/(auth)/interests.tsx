import { router } from 'expo-router';

import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { Progress } from '@/components/display';
import { InterestChips } from '@/components/interest-chips';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { useI18n } from '@/i18n';
import { goBack } from '@/lib/navigation';
import { useToggleSet } from '@/lib/use-toggle-set';
import type { GenreId } from '@/types';

const MINIMUM = 3;

export default function InterestsScreen() {
  const { t, fmt } = useI18n();
  const [genres, toggleGenre] = useToggleSet<GenreId>(['lit', 'cls']);
  const [languages, toggleLanguage] = useToggleSet<string>(['ar', 'en']);
  const next = () => router.push('/goal');
  const missing = MINIMUM - genres.length;
  return (
    <Screen>
      <Header
        onBack={() => goBack('/home')}
        right={<Button variant="tertiary" compact label={t.skip} onPress={next} />}>
        <Text variant="cap" color="n600" center style={{ flex: 1 }}>
          {fmt(t.stepOf, { a: 1, b: 2 })}
        </Text>
      </Header>
      <Progress percent={50} height={4} square />
      <Body px={20} pt={20} pb={20} gap={16}>
        <Box gap={8}>
          <Text variant="h2" accessibilityRole="header">
            {t.interestsTitle}
          </Text>
          <Text color="n600">{t.interestsSub}</Text>
        </Box>
        <InterestChips kind="genres" selected={genres} onToggle={toggleGenre} />
        <Box gap={8} pt={8}>
          <Text variant="h3" accessibilityRole="header">
            {t.bookLangsTitle}
          </Text>
          <Text variant="cap" color="n600">
            {t.bookLangsSub}
          </Text>
          <InterestChips kind="languages" selected={languages} onToggle={toggleLanguage} />
        </Box>
      </Body>
      <ActionBar>
        <Button
          grow
          disabled={missing > 0}
          label={
            missing > 0 ? fmt(t.selectMore, { n: missing }) : fmt(t.continueN, { n: genres.length })
          }
          onPress={next}
        />
      </ActionBar>
    </Screen>
  );
}
