import { router } from 'expo-router';
import { useState } from 'react';

import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { Card, Progress } from '@/components/display';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { GoalCounter, GoalPresets } from '@/components/sheets/goal-sheet';
import { Text } from '@/components/text';
import { useI18n } from '@/i18n';
import { goBack } from '@/lib/navigation';

export default function GoalScreen() {
  const { t, fmt } = useI18n();
  const [goal, setGoal] = useState(12);
  const finish = (toast?: string) =>
    router.dismissTo({ pathname: '/home', params: { setup: '', toast } });
  return (
    <Screen>
      <Header
        onBack={() => goBack('/interests')}
        right={<Button variant="tertiary" compact label={t.skip} onPress={() => finish()} />}>
        <Text variant="cap" color="n600" center style={{ flex: 1 }}>
          {fmt(t.stepOf, { a: 2, b: 2 })}
        </Text>
      </Header>
      <Progress percent={100} height={4} square />
      <Body px={20} pt={20} pb={20} gap={20}>
        <Box gap={8}>
          <Text variant="h2" accessibilityRole="header">
            {t.goalTitle}
          </Text>
          <Text color="n600">{t.goalSub}</Text>
        </Box>
        <Card tone="soft" style={{ padding: 20, alignItems: 'center' }}>
          <GoalCounter large value={goal} onChange={setGoal} />
        </Card>
        <GoalPresets value={goal} onChange={setGoal} />
      </Body>
      <ActionBar stack>
        <Button label={t.saveGoal} onPress={() => finish('setupDone')} />
        <Button variant="tertiary" compact label={t.skipForNow} onPress={() => finish()} />
      </ActionBar>
    </Screen>
  );
}
