import { View } from 'react-native';

import { useI18n } from '@/i18n';
import { goalView, readingStats } from '@/lib/goal';
import { colors } from '@/theme/tokens';

import { Box } from './box';
import { Button } from './button';
import { Badge, Card, GoalRing, Grid, Progress } from './display';
import { Body } from './screen';
import { Span, Text } from './text';

const BAR_HEIGHT = 64;

export function ReadingStatsPanel({ onEditGoal }: { onEditGoal: () => void }) {
  const i18n = useI18n();
  const { t } = i18n;
  const goal = goalView(i18n);
  const stats = readingStats(i18n);
  return (
    <Body px={20} pt={8} pb={24} gap={16}>
      <Card tone="soft" gap={12}>
        <Box row gap={16}>
          <GoalRing percent={goal.percent}>
            <Text weight="800" center style={{ fontSize: 16, lineHeight: 18 }}>
              {goal.done}
            </Text>
            <Text variant="cap" weight="600" color="n600" center>{`/${goal.target}`}</Text>
          </GoalRing>
          <Box fill gap={4}>
            <Text variant="overline" color="n600">
              {goal.title}
            </Text>
            <Text variant="h2">{goal.line}</Text>
            <Badge
              self="flex-start"
              icon="check"
              tone={goal.behind ? 'amber' : 'green'}
              label={goal.status}
            />
          </Box>
        </Box>
        <Text variant="cap" color="n600">
          {goal.pace}
        </Text>
        <Button variant="secondary" compact icon="edit" label={t.editGoal} onPress={onEditGoal} />
      </Card>

      <Grid gap={10}>
        {stats.totals.map((item) => (
          <Card key={item.label} gap={4} style={{ flexGrow: 1 }}>
            <Text weight="800" style={{ fontSize: 22, lineHeight: 28 }}>
              {item.value}
            </Text>
            <Text variant="cap" color="n600">
              {item.label}
            </Text>
          </Card>
        ))}
      </Grid>

      <Card gap={12}>
        <Text variant="h3" accessibilityRole="header">
          {t.booksPerMonth}
        </Text>
        <Box row gap={8} align="flex-end">
          {stats.perMonth.map((month) => (
            <View
              key={month.label}
              accessible
              accessibilityLabel={`${month.label}: ${month.count}`}
              style={{ flex: 1, alignItems: 'center', gap: 4 }}>
              <Text variant="cap" weight="600">
                {month.count}
              </Text>
              <View
                style={{
                  width: '100%',
                  height: Math.max(4, Math.round((month.count / stats.busiest) * BAR_HEIGHT)),
                  borderTopLeftRadius: 4,
                  borderTopRightRadius: 4,
                  backgroundColor: month.current ? colors.o500 : colors.o300,
                }}
              />
              <Text variant="cap" color="n600" lines={1} style={{ fontSize: 11 }}>
                {month.label}
              </Text>
            </View>
          ))}
        </Box>
      </Card>

      <Card>
        <Text variant="h3" accessibilityRole="header">
          {t.languagesRead}
        </Text>
        <Progress percent={stats.arabicPercent} height={12} track="i200" />
        <Box row justify="space-between">
          <Legend color={colors.o500} label={t.arabic} value={`${stats.arabicPercent}%`} />
          <Legend
            color={colors.i200}
            outlined
            label={t.english}
            value={`${100 - stats.arabicPercent}%`}
          />
        </Box>
      </Card>
    </Body>
  );
}

function Legend({
  color,
  outlined,
  label,
  value,
}: {
  color: string;
  outlined?: boolean;
  label: string;
  value: string;
}) {
  return (
    <Box row gap={6}>
      <View
        style={{
          width: 10,
          height: 10,
          borderRadius: 2,
          backgroundColor: color,
          borderWidth: outlined ? 1 : 0,
          borderColor: colors.i500,
        }}
      />
      <Text variant="cap">
        {`${label} `}
        <Span weight="700">{value}</Span>
      </Text>
    </Box>
  );
}
