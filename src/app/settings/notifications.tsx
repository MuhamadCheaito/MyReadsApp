import { SwitchRow } from '@/components/controls';
import { Box } from '@/components/box';
import { Alert } from '@/components/display';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { List, Overline } from '@/components/section';
import { useI18n } from '@/i18n';
import { goBack, useVariant } from '@/lib/navigation';
import { useToggleSet } from '@/lib/use-toggle-set';

const groups = [
  { title: 'grpComments', rows: ['nComments', 'nReplies', 'nLikes'] },
  { title: 'grpClubs', rows: ['nDisc', 'nMembership', 'nReqs', 'nMeet'] },
  { title: 'grpReading', rows: ['nRemind', 'nDigest'] },
] as const;

type Preference = (typeof groups)[number]['rows'][number];

export default function NotificationSettingsScreen() {
  const { t } = useI18n();
  const blocked = useVariant() === 'permOff';
  const [enabled, toggle] = useToggleSet<Preference>([
    'nComments',
    'nReplies',
    'nDisc',
    'nMembership',
    'nReqs',
    'nMeet',
  ]);
  return (
    <Screen>
      <Header border title={t.notifications} onBack={() => goBack('/settings')} />
      <Body>
        {blocked && (
          <Box px={20} pt={16}>
            <Alert tone="warn" icon="bellOff" text={t.permOff} action={t.openDevice} />
          </Box>
        )}
        {groups.map((group) => (
          <Box key={group.title}>
            <Overline>{t[group.title]}</Overline>
            <List>
              {group.rows.map((key) => (
                <SwitchRow
                  key={key}
                  row
                  title={t[key]}
                  subtitle={key === 'nMembership' ? t.nMembershipD : undefined}
                  on={enabled.includes(key)}
                  onPress={() => toggle(key)}
                />
              ))}
            </List>
          </Box>
        ))}
        <BottomInset min={24} />
      </Body>
    </Screen>
  );
}
