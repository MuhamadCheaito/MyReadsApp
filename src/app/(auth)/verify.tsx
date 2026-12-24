import { router } from 'expo-router';

import { Button } from '@/components/button';
import { HeroIcon } from '@/components/display';
import { Field, HelpText, Input } from '@/components/fields';
import { Body, Header, Screen } from '@/components/screen';
import { Span, Text } from '@/components/text';
import { formDefaults } from '@/fixtures/forms';
import { useI18n } from '@/i18n';
import { goBack, useVariant } from '@/lib/navigation';

export default function VerifyScreen() {
  const { t } = useI18n();
  const invalid = useVariant() === 'error';
  const back = () => goBack('/sign-up');
  return (
    <Screen>
      <Header onBack={back} />
      <Body px={24} pt={16} pb={24} gap={16} style={{ alignItems: 'center' }}>
        <HeroIcon icon="mail" tone="indigo" />
        <Text variant="h1" center accessibilityRole="header">
          {t.verifyTitle}
        </Text>
        <Text color="n600" center>
          {t.verifySub} <Span color="ink">{formDefaults.email}</Span>
        </Text>
        <Field label={t.code} error={invalid && t.eCode} style={{ alignSelf: 'stretch' }}>
          <Input
            ltr
            size={24}
            weight="700"
            invalid={invalid}
            defaultValue={invalid ? '481' : ''}
            placeholder="000000"
            maxLength={6}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            inputStyle={{ textAlign: 'center', letterSpacing: 12 }}
          />
          <HelpText icon="clock">{t.codeHelp}</HelpText>
        </Field>
        <Button
          label={t.verify}
          onPress={() =>
            router.replace({ pathname: '/home', params: { setup: '1', toast: 'welcomeLina' } })
          }
          style={{ alignSelf: 'stretch' }}
        />
        <Button variant="tertiary" compact disabled label={t.resendIn} />
        <Button variant="tertiary" compact label={t.changeEmail} onPress={back} />
      </Body>
    </Screen>
  );
}
