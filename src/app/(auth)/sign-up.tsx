import { router } from 'expo-router';

import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { Alert } from '@/components/display';
import { Field, Input } from '@/components/fields';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { OrDivider, SocialButtons } from '@/components/social-buttons';
import { Text } from '@/components/text';
import { formDefaults } from '@/fixtures/forms';
import { useI18n } from '@/i18n';
import { goBack, useVariant } from '@/lib/navigation';

export default function SignUpScreen() {
  const { t, fmt, count } = useI18n();
  const invalid = useVariant() === 'error';
  const enter = () =>
    router.replace({ pathname: '/home', params: { setup: '1', toast: 'welcomeLina' } });
  return (
    <Screen>
      <Header onBack={() => goBack('/start')} />
      <Body px={24} pb={24}>
        <Text variant="h1" accessibilityRole="header">
          {t.signupTitle}
        </Text>
        <Text color="n600" style={{ marginTop: 4, marginBottom: 20 }}>
          {t.signupSub}
        </Text>
        <SocialButtons onPress={enter} />
        <OrDivider label={t.orEmail} />
        <Box gap={16}>
          {invalid && (
            <Alert tone="error" icon="alert" text={fmt(t.eFix, { n: count(3, 'fields') })} />
          )}
          <Field label={t.fullName} error={invalid && t.eName}>
            <Input
              icon="user"
              invalid={invalid}
              defaultValue={invalid ? '' : formDefaults.name}
              placeholder={t.fullNamePh}
              autoComplete="name"
            />
          </Field>
          <Field label={t.email} error={invalid && t.eEmail}>
            <Input
              ltr
              icon="at"
              invalid={invalid}
              defaultValue={invalid ? 'lina.haddad@' : formDefaults.email}
              placeholder={t.emailPh}
              keyboardType="email-address"
              autoComplete="email"
            />
          </Field>
          <Field
            label={t.password}
            error={invalid && t.ePw}
            help={invalid ? undefined : t.pwHelp}
            helpIcon="info">
            <Input
              ltr
              password
              icon="key"
              invalid={invalid}
              defaultValue={invalid ? 'read' : formDefaults.password}
              placeholder={t.passwordPh}
              autoComplete="new-password"
            />
          </Field>
        </Box>
        <Button
          label={t.createAccount}
          onPress={() => router.push('/verify')}
          style={{ marginTop: 20 }}
        />
        <Text variant="cap" color="n600" center style={{ marginTop: 14 }}>
          {t.terms}
        </Text>
        <Box row wrap justify="center" gap={4} mt={4}>
          <Text color="n600">{t.haveAccount}</Text>
          <Button
            variant="tertiary"
            compact
            label={t.signIn}
            onPress={() => router.push('/sign-in')}
          />
        </Box>
        <BottomInset />
      </Body>
    </Screen>
  );
}
