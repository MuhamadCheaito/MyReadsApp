import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { Avatar, Card, IconTile } from '@/components/display';
import { Field, Input, TextArea } from '@/components/fields';
import { ChevronEnd } from '@/components/icon';
import { InterestChips } from '@/components/interest-chips';
import { Overlay, useOverlay } from '@/components/overlay';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { GoalSheet } from '@/components/sheets/goal-sheet';
import { PhotoSourceSheet } from '@/components/sheets/photo-source-sheet';
import { Text } from '@/components/text';
import { me } from '@/fixtures/people';
import { useI18n } from '@/i18n';
import { goalView } from '@/lib/goal';
import { goBack } from '@/lib/navigation';
import { useToggleSet } from '@/lib/use-toggle-set';
import type { GenreId } from '@/types';

export default function EditProfileScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const [genres, toggleGenre] = useToggleSet<GenreId>(['lit', 'cls']);
  const [languages, toggleLanguage] = useToggleSet<string>(['ar', 'en']);
  const { overlay, open, close } = useOverlay<'photoSource' | 'goalEdit'>();
  const back = () => goBack('/profile');
  return (
    <Screen>
      <Header border close title={t.editProfile} onBack={back} />
      <Body px={20} pt={16} pb={24} gap={16}>
        <Box align="center" gap={8}>
          <Avatar initials={me.initials} color={me.color} size={80} />
          <Button
            variant="tertiary"
            compact
            icon="camera"
            label={t.changePhoto}
            onPress={() => open('photoSource')}
          />
        </Box>
        <Field label={t.name}>
          <Input defaultValue={me.name} />
        </Field>
        <Field label={t.username}>
          <Input ltr prefix="@" defaultValue={me.handle} />
        </Field>
        <Field label={t.bio}>
          <TextArea
            rows={3}
            defaultValue={me.bio}
            placeholder={t.bioPh}
            maxLength={160}
            count="160"
          />
        </Field>
        <Field label={t.readingInterests}>
          <InterestChips compact kind="genres" selected={genres} onToggle={toggleGenre} />
        </Field>
        <Field label={t.bookLangsTitle}>
          <InterestChips compact kind="languages" selected={languages} onToggle={toggleLanguage} />
        </Field>
        <Card
          row
          gap={12}
          onPress={() => open('goalEdit')}
          style={{ paddingVertical: 12, paddingHorizontal: 14 }}>
          <IconTile icon="target" tone="orange" />
          <Box fill>
            <Text variant="cap" color="n600">
              {t.readingGoal}
            </Text>
            <Text weight="600">{goalView(i18n).row}</Text>
          </Box>
          <ChevronEnd />
        </Card>
      </Body>
      <ActionBar>
        <Button grow label={t.saveChanges} onPress={back} />
      </ActionBar>
      <Overlay visible={!!overlay} onClose={close}>
        {overlay === 'photoSource' && <PhotoSourceSheet onPick={close} onClose={close} />}
        {overlay === 'goalEdit' && <GoalSheet onClose={close} />}
      </Overlay>
    </Screen>
  );
}
