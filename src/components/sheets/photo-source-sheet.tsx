import { useI18n } from '@/i18n';

import { Box } from '../box';
import { Tap } from '../button';
import { Alert, IconTile } from '../display';
import { Sheet } from '../overlay';
import { Text } from '../text';

export function PhotoSourceSheet({
  denied,
  onPick,
  onClose,
}: {
  denied?: boolean;
  onPick: () => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const sources = [
    { icon: 'camera' as const, label: t.takePhoto },
    { icon: 'image' as const, label: t.chooseLib },
  ];
  return (
    <Sheet title={t.coverSrcT} onClose={onClose} gap={8}>
      {denied && <Alert tone="warn" icon="image" text={t.permDenied} action={t.openSettings} />}
      {sources.map((source) => (
        <Tap key={source.label} onPress={onPick}>
          <Box row gap={12} style={{ minHeight: 52 }}>
            <IconTile icon={source.icon} />
            <Text variant="t1">{source.label}</Text>
          </Box>
        </Tap>
      ))}
    </Sheet>
  );
}
