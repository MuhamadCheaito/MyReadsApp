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

export default function SignInScreen() {
  const { t } = useI18n();
  const invalid = useVariant() === 'error';
  const enter = () => router.replace({ pathname: '/home', params: { toast: 'welcomeBack' } });
  return (
    <Screen>
      <Header onBack={() => goBack('/start')} />
      <Body px={24} pb={24}>
        <Text variant="h1" accessibilityRole="header">
          {t.signinTitle}
        </Text>
        <Text color="n600" style={{ marginTop: 4 }}>
          {t.signinSub}
        </Text>
        <Box gap={16} mt={invalid ? 16 : 20}>
          {invalid && <Alert tone="error" icon="alert" text={t.eSignin} />}
          <Field label={t.emailOrUser}>
            <Input
              ltr
              icon="user"
              invalid={invalid}
              defaultValue={formDefaults.email}
              placeholder={t.emailPh}
              autoComplete="username"
            />
          </Field>
          <Field label={t.password}>
            <Input
              ltr
              password
              icon="key"
              invalid={invalid}
              defaultValue={invalid ? 'readmore' : formDefaults.password}
              placeholder={t.passwordPh}
              autoComplete="current-password"
            />
            <Button
              variant="tertiary"
              compact
              label={t.forgot}
              onPress={() => router.push('/forgot-password')}
              style={{ alignSelf: 'flex-end' }}
            />
          </Field>
        </Box>
        <Button label={t.signIn} onPress={enter} style={{ marginTop: 8 }} />
        <OrDivider label={t.or} />
        <SocialButtons onPress={enter} />
        <Box row wrap justify="center" gap={4} mt={16}>
          <Text color="n600">{t.newHere}</Text>
          <Button
            variant="tertiary"
            compact
            label={t.createAccount}
            onPress={() => router.push('/sign-up')}
          />
        </Box>
        <BottomInset />
      </Body>
    </Screen>
  );
}
