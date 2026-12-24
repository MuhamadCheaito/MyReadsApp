import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { BookCard } from '@/components/book-rows';
import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { Chip, ChipGroup, OptionCard } from '@/components/controls';
import { Alert } from '@/components/display';
import { Field, Input, TextArea } from '@/components/fields';
import { Overlay, useOverlay } from '@/components/overlay';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { PickBookSheet } from '@/components/sheets/pick-book-sheet';
import { clubs } from '@/fixtures/clubs';
import { clubDraft } from '@/fixtures/forms';
import { useI18n } from '@/i18n';
import { bookView } from '@/lib/books';
import { goBack, useVariant } from '@/lib/navigation';
import type { Club } from '@/types';

/** Creates a club, or edits the one named by `id`. */
export default function EditClubScreen() {
  const i18n = useI18n();
  const { t, fmt, count } = i18n;
  const { id } = useLocalSearchParams<{ id?: string }>();
  const variant = useVariant();
  const invalid = variant === 'error';
  const existing: Club | undefined = id ? clubs[id] : undefined;
  const initial = existing
    ? { name: existing.name, description: existing.description, rules: existing.rules.join('\n') }
    : variant === 'filled'
      ? clubDraft
      : { name: '', description: '', rules: '' };
  const [language, setLanguage] = useState<Club['lang']>(existing?.lang ?? 'ar');
  const [isPrivate, setPrivate] = useState(existing?.isPrivate ?? false);
  const [bookId, setBookId] = useState(existing?.bookId ?? 'b1');
  const { overlay, open, close } = useOverlay<'pickBook'>();
  const save = () =>
    router.dismissTo({
      pathname: '/club/[id]',
      params: { id: 'c2', tab: existing ? 'about' : 'threads' },
    });
  return (
    <Screen>
      <Header
        border
        close
        title={existing ? t.editClubT : t.createClubT}
        onBack={() => goBack('/clubs')}
      />
      <Body px={20} pt={16} pb={24} gap={16}>
        {invalid && (
          <Alert tone="error" icon="alert" text={fmt(t.eFix, { n: count(2, 'fields') })} />
        )}
        <Field label={t.clubName} error={invalid && t.eClubName}>
          <Input
            invalid={invalid}
            maxLength={60}
            defaultValue={initial.name}
            placeholder={t.clubNamePh}
          />
        </Field>
        <Field label={t.clubDesc} error={invalid && t.eClubDesc}>
          <TextArea
            rows={3}
            invalid={invalid}
            defaultValue={initial.description}
            placeholder={t.clubDescPh}
          />
        </Field>
        <Field label={t.clubLangL}>
          <ChipGroup>
            {(['ar', 'en', 'both'] as const).map((value) => (
              <Chip
                key={value}
                check
                label={i18n.langName(value)}
                selected={language === value}
                onPress={() => setLanguage(value)}
              />
            ))}
          </ChipGroup>
        </Field>
        <Field label={t.privacyL}>
          <Box gap={8}>
            <OptionCard
              icon="globe"
              title={t.publicC}
              subtitle={t.pubClubD}
              selected={!isPrivate}
              onPress={() => setPrivate(false)}
            />
            <OptionCard
              icon="lock"
              title={t.privateC}
              subtitle={t.privClubD}
              selected={isPrivate}
              onPress={() => setPrivate(true)}
            />
          </Box>
        </Field>
        <Field label={t.clubRules} optional>
          <TextArea rows={3} defaultValue={initial.rules} placeholder={t.clubRulesPh} />
        </Field>
        <Field label={t.chooseBook}>
          <BookCard
            book={bookView(bookId, i18n)}
            action={t.change}
            onPress={() => open('pickBook')}
          />
        </Field>
      </Body>
      <ActionBar>
        <Button grow label={existing ? t.saveChanges : t.createClub} onPress={save} />
      </ActionBar>
      <Overlay visible={!!overlay} onClose={close}>
        <PickBookSheet selectedId={bookId} onPick={setBookId} onClose={close} />
      </Overlay>
    </Screen>
  );
}
