import { useState } from 'react';

import { yearlyGoal } from '@/fixtures/library';
import { useI18n } from '@/i18n';
import { goalHint } from '@/lib/goal';

import { Box } from '../box';
import { Button } from '../button';
import { Chip, ChipGroup } from '../controls';
import { Sheet } from '../overlay';
import { Text } from '../text';

const presets = [6, 12, 24, 52];

/** Goal number with step buttons. Shared by first-time setup and the edit sheet. */
export function GoalCounter({
  value,
  onChange,
  large,
}: {
  value: number;
  onChange: (value: number) => void;
  large?: boolean;
}) {
  const i18n = useI18n();
  const { t, noun, rtl } = i18n;
  const size = large ? 44 : 40;
  return (
    <>
      <Box row gap={16}>
        <Button
          variant="secondary"
          icon="minus"
          iconSize={24}
          accessibilityLabel={t.decrease}
          onPress={() => onChange(Math.max(1, value - 1))}
          style={{ width: 48, paddingHorizontal: 0 }}
        />
        <Text
          weight="800"
          center
          style={{ fontSize: size, lineHeight: size + 8, minWidth: size * 2 }}>
          {value}
        </Text>
        <Button
          variant="secondary"
          icon="plus"
          iconSize={24}
          accessibilityLabel={t.increase}
          onPress={() => onChange(Math.min(365, value + 1))}
          style={{ width: 48, paddingHorizontal: 0 }}
        />
      </Box>
      <Text weight="500">{`${noun(value, 'books')} ${rtl ? 'في' : 'in'} 2026`}</Text>
      <Text variant="cap" color="n600" center>
        {goalHint(value, i18n)}
      </Text>
    </>
  );
}

export function GoalPresets({
  value,
  onChange,
  compact,
}: {
  value: number;
  onChange: (value: number) => void;
  compact?: boolean;
}) {
  return (
    <ChipGroup center>
      {presets.map((preset) => (
        <Chip
          key={preset}
          compact={compact}
          label={String(preset)}
          selected={value === preset}
          onPress={() => onChange(preset)}
          style={{ minWidth: compact ? 56 : 64 }}
        />
      ))}
    </ChipGroup>
  );
}

export function GoalSheet({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const [goal, setGoal] = useState(yearlyGoal);
  return (
    <Sheet
      title={t.editGoal}
      onClose={onClose}
      gap={12}
      center
      footer={<Button grow label={t.saveGoal} onPress={onClose} />}>
      <GoalCounter value={goal} onChange={setGoal} />
      <GoalPresets compact value={goal} onChange={setGoal} />
      <Button variant="tertiary" compact label={t.turnOffGoal} onPress={onClose} />
    </Sheet>
  );
}
