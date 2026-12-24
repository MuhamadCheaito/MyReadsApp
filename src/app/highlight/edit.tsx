import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { BookCard } from '@/components/book-rows';
import { Button } from '@/components/button';
import { SwitchRow } from '@/components/controls';
import { Field, Input, TextArea } from '@/components/fields';
import { Overlay, useOverlay } from '@/components/overlay';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { PickBookSheet } from '@/components/sheets/pick-book-sheet';
import { VisibilityOptions } from '@/components/sheets/visibility-options';
import { highlightDraft } from '@/fixtures/forms';
import { highlights } from '@/fixtures/highlights';
import { useI18n } from '@/i18n';
import { bookView } from '@/lib/books';
import { goBack, useVariant } from '@/lib/navigation';
import type { Visibility } from '@/types';

type EditParams = { id?: string; book?: string; visibility?: Visibility };

/** Adds a highlight, or edits the one named by `id`. */
export default function EditHighlightScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const params = useLocalSearchParams<EditParams>();
  const variant = useVariant();
  const existing = highlights.find((item) => item.id === params.id);
  const initial =
    existing ?? (variant === 'filled' ? highlightDraft : { quote: '', location: '', note: '' });
  const [bookId, setBookId] = useState(existing?.bookId ?? params.book ?? 'b1');
  const [visibility, setVisibility] = useState<Visibility>(
    existing?.visibility ?? params.visibility ?? 'priv',
  );
  const [shareNote, setShareNote] = useState(existing?.noteShared ?? false);
  const [quote, setQuote] = useState(initial.quote);
  const [missing, setMissing] = useState(variant === 'error');
  const { overlay, open, close } = useOverlay<'pickBook'>();

  const save = () => {
    if (!quote.trim()) return setMissing(true);
    router.dismissTo({
      pathname: '/library',
      params: { view: 'highlights', book: existing?.bookId ?? 'b3', toast: 'hlSavedToast' },
    });
  };
  return (
    <Screen>
      <Header
        border
        close
        title={existing ? t.editHlT : t.addHlT}
        onBack={() => goBack({ pathname: '/library', params: { view: 'highlights' } })}
      />
      <Body px={20} pt={16} pb={24} gap={16}>
        <Field label={t.bookL}>
          <BookCard
            book={bookView(bookId, i18n)}
            action={t.change}
            onPress={() => open('pickBook')}
          />
        </Field>
        <Field label={t.passage} error={missing && t.ePassage} help={t.passageHelp}>
          <TextArea
            serif
            size={18}
            rows={5}
            invalid={missing}
            defaultValue={quote}
            placeholder={t.passagePh}
            onChangeText={(value) => {
              setQuote(value);
              setMissing(false);
            }}
          />
        </Field>
        <Field label={t.location} optional>
          <Input defaultValue={initial.location} placeholder={t.locationPh} />
        </Field>
        <Field label={t.personalNote} optional help={t.noteHelp} helpIcon="lock">
          <TextArea rows={3} defaultValue={initial.note} placeholder={t.notePh} />
        </Field>
        <Field label={t.whoCanSee}>
          <VisibilityOptions value={visibility} onChange={setVisibility} />
        </Field>
        {visibility === 'pub' && (
          <SwitchRow
            strong
            title={t.shareNote}
            subtitle={t.shareNoteHelp}
            on={shareNote}
            onPress={() => setShareNote(!shareNote)}
          />
        )}
      </Body>
      <ActionBar>
        <Button grow label={t.saveHl} onPress={save} />
      </ActionBar>
      <Overlay visible={!!overlay} onClose={close}>
        <PickBookSheet selectedId={bookId} onPick={setBookId} onClose={close} />
      </Overlay>
    </Screen>
  );
}
