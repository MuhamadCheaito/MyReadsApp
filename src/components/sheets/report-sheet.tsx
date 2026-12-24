import { useState } from 'react';

import { useI18n } from '@/i18n';

import { Box } from '../box';
import { Button } from '../button';
import { RadioRow } from '../controls';
import { Field, TextArea } from '../fields';
import { Sheet } from '../overlay';

const reasons = ['rsSpoil', 'rsHarass', 'rsSpam', 'rsOff', 'rsOther'] as const;

export function ReportSheet({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const [reason, setReason] = useState<(typeof reasons)[number]>('rsSpoil');
  return (
    <Sheet
      title={t.reportT}
      subtitle={t.reportSub}
      onClose={onClose}
      gap={12}
      footer={
        <>
          <Button variant="secondary" grow label={t.cancel} onPress={onClose} />
          <Button grow icon="flag" label={t.submitReport} onPress={onClose} />
        </>
      }>
      <Box>
        {reasons.map((key) => (
          <RadioRow
            key={key}
            radioFirst
            label={t[key]}
            selected={reason === key}
            onPress={() => setReason(key)}
          />
        ))}
      </Box>
      <Field label={t.reportDetails} optional>
        <TextArea rows={2} />
      </Field>
    </Sheet>
  );
}
