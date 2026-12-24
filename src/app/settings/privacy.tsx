import { useState } from 'react';

import { Box } from '@/components/box';
import { OptionCard, Segmented, SwitchRow } from '@/components/controls';
import { Card, IconTile } from '@/components/display';
import { Field } from '@/components/fields';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { useI18n } from '@/i18n';
import { goBack } from '@/lib/navigation';
import type { Visibility } from '@/types';

export default function PrivacyScreen() {
  const { t } = useI18n();
  const [isPublic, setPublic] = useState(true);
  const [showCurrent, setShowCurrent] = useState(true);
  const [showClubs, setShowClubs] = useState(true);
  const [highlights, setHighlights] = useState<Visibility>('priv');
  return (
    <Screen>
      <Header border title={t.privacy} onBack={() => goBack('/settings')} />
      <Body px={20} pt={16} pb={24} gap={16}>
        <Field label={t.profileVis}>
          <Box gap={8}>
            <OptionCard
              icon="globe"
              title={t.publicProfile}
              subtitle={t.pubProfD}
              selected={isPublic}
              onPress={() => setPublic(true)}
            />
            <OptionCard
              icon="lock"
              title={t.privateProfile}
              subtitle={t.privProfD}
              selected={!isPublic}
              onPress={() => setPublic(false)}
            />
          </Box>
        </Field>
        <Box>
          <SwitchRow
            title={t.showCurrent}
            on={showCurrent}
            onPress={() => setShowCurrent(!showCurrent)}
          />
          <SwitchRow title={t.showClubs} on={showClubs} onPress={() => setShowClubs(!showClubs)} />
        </Box>
        <Field label={t.hlDefault} help={t.notesAlways} helpIcon="lock">
          <Segmented
            options={[
              { value: 'priv', label: t.private },
              { value: 'pub', label: t.public },
            ]}
            value={highlights}
            onChange={setHighlights}
          />
        </Field>
        <Card row gap={12} style={{ paddingVertical: 12, paddingHorizontal: 14 }}>
          <IconTile icon="shield" />
          <Text weight="500" style={{ flex: 1 }}>
            {t.blocked}
          </Text>
          <Text color="n600">0</Text>
        </Card>
        <BottomInset />
      </Body>
    </Screen>
  );
}
