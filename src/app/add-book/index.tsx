import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Box } from '@/components/box';
import { Button, Tap } from '@/components/button';
import { CheckRow, Chip, ChipGroup } from '@/components/controls';
import { BookCover } from '@/components/book-cover';
import { Alert } from '@/components/display';
import { Field, HelpText, Input, TextArea } from '@/components/fields';
import { Icon } from '@/components/icon';
import { Overlay, useOverlay } from '@/components/overlay';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { PhotoSourceSheet } from '@/components/sheets/photo-source-sheet';
import { Text } from '@/components/text';
import { submittedCover } from '@/fixtures/books';
import { bookSubmission } from '@/fixtures/forms';
import { useI18n } from '@/i18n';
import { goBack, useVariant } from '@/lib/navigation';
import { isArabic } from '@/lib/text-direction';
import { colors } from '@/theme/tokens';

export default function AddBookScreen() {
  const { t, fmt, count } = useI18n();
  const variant = useVariant();
  const { title: initialTitle = '' } = useLocalSearchParams<{ title?: string }>();
  const filled = variant === 'filled';
  const invalid = variant === 'error';
  const [title, setTitle] = useState(filled ? bookSubmission.title : initialTitle);
  const [author, setAuthor] = useState(filled ? bookSubmission.author : '');
  const [language, setLanguage] = useState(filled ? 'ar' : '');
  const [hasCover, setHasCover] = useState(filled);
  const [alsoAdd, setAlsoAdd] = useState(true);
  const { overlay, open, close } = useOverlay<'photoSource'>();
  const languages = [
    ['ar', t.arabic],
    ['en', t.english],
    ['fr', t.french],
    ['other', t.other],
  ];
  return (
    <Screen>
      <Header border close title={t.addBookTitle} onBack={() => goBack('/search')} />
      <Body px={20} pt={16} pb={24} gap={16}>
        <Alert tone="info" icon="info" text={t.addBookInfo} />
        {invalid && (
          <Alert tone="error" icon="alert" text={fmt(t.eFix, { n: count(5, 'fields') })} />
        )}
        <Text variant="cap" color="n600">
          {t.allRequired}
        </Text>
        <Box row gap={16} align="flex-start">
          <Box gap={6}>
            <Text variant="label">{t.cover}</Text>
            <Tap
              onPress={() => open('photoSource')}
              accessibilityLabel={hasCover ? t.changeCover : t.addCover}>
              {hasCover ? (
                <Box gap={4} align="center">
                  <BookCover
                    size="m"
                    book={{
                      title: title || '—',
                      author,
                      cover: submittedCover,
                      rtl: isArabic(title),
                    }}
                  />
                  <Text variant="cap" weight="600" color="i600">
                    {t.changeCover}
                  </Text>
                </Box>
              ) : (
                <Box
                  align="center"
                  justify="center"
                  gap={6}
                  p={8}
                  style={[styles.coverSlot, invalid && { borderColor: colors.red600 }]}>
                  <Icon name="camera" color="n600" />
                  <Text variant="cap" color="n600" center>
                    {t.addCover}
                  </Text>
                </Box>
              )}
            </Tap>
          </Box>
          <Box fill gap={12}>
            <Field label={t.title} error={invalid && t.eTitle}>
              <Input
                invalid={invalid}
                defaultValue={title}
                onChangeText={setTitle}
                placeholder={t.titlePh}
              />
            </Field>
            <Field label={t.author} error={invalid && t.eAuthor}>
              <Input
                invalid={invalid}
                defaultValue={author}
                onChangeText={setAuthor}
                placeholder={t.authorPh}
              />
            </Field>
          </Box>
        </Box>
        {invalid && (
          <HelpText icon="alert" tone="error" style={{ marginTop: -8 }}>
            {t.eCover}
          </HelpText>
        )}
        <Field label={t.bookLanguage} error={invalid && t.eLang}>
          <ChipGroup>
            {languages.map(([value, label]) => (
              <Chip
                key={value}
                check
                label={label}
                selected={language === value}
                onPress={() => setLanguage(value)}
              />
            ))}
          </ChipGroup>
        </Field>
        <Field label={t.isbn} optional error={invalid && t.eIsbn} help={t.isbnHelp}>
          <Input
            ltr
            icon="hash"
            invalid={invalid}
            defaultValue={invalid ? '97899536' : filled ? bookSubmission.isbn : ''}
            placeholder={t.isbnPh}
          />
        </Field>
        <Field label={t.pageCount} optional style={{ width: 160 }}>
          <Input ltr keyboardType="number-pad" defaultValue={filled ? bookSubmission.pages : ''} />
        </Field>
        <Field label={t.description} optional>
          <TextArea
            rows={4}
            defaultValue={filled ? bookSubmission.description : ''}
            placeholder={t.descPh}
          />
        </Field>
        <CheckRow label={t.alsoAdd} checked={alsoAdd} onPress={() => setAlsoAdd(!alsoAdd)} />
      </Body>
      <ActionBar>
        <Button grow label={t.checkSubmit} onPress={() => router.push('/add-book/duplicates')} />
      </ActionBar>
      <Overlay visible={!!overlay} onClose={close}>
        <PhotoSourceSheet
          denied={variant === 'permDenied'}
          onClose={close}
          onPick={() => {
            setHasCover(true);
            close();
          }}
        />
      </Overlay>
    </Screen>
  );
}

const styles = StyleSheet.create({
  coverSlot: {
    width: 96,
    height: 144,
    borderRadius: 8,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.n400,
    backgroundColor: colors.n50,
  },
});
