import { router } from 'expo-router';

import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { Badge, IconTile } from '@/components/display';
import { ChevronEnd, FacebookLogo, GoogleLogo } from '@/components/icon';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { List, Overline, Row } from '@/components/section';
import { Text } from '@/components/text';
import { formDefaults } from '@/fixtures/forms';
import { useI18n } from '@/i18n';
import { goBack } from '@/lib/navigation';

export default function AccountScreen() {
  const { t } = useI18n();
  return (
    <Screen>
      <Header border title={t.accountSettings} onBack={() => goBack('/settings')} />
      <Body pb={24}>
        <List style={{ paddingTop: 8 }}>
          <Row>
            <IconTile icon="mail" />
            <Box fill>
              <Text variant="cap" color="n600">
                {t.email}
              </Text>
              <Text weight="500">{formDefaults.email}</Text>
            </Box>
          </Row>
          <Row onPress={() => router.push('/forgot-password')}>
            <IconTile icon="key" />
            <Text weight="500" style={{ flex: 1 }}>
              {t.changePw}
            </Text>
            <ChevronEnd />
          </Row>
        </List>
        <Overline>{t.connected}</Overline>
        <List>
          <Row>
            <GoogleLogo size={24} />
            <Text weight="500" style={{ flex: 1 }}>
              Google
            </Text>
            <Badge icon="check" tone="green" label={t.connectedL} />
          </Row>
          <Row>
            <FacebookLogo size={24} />
            <Text weight="500" style={{ flex: 1 }}>
              Facebook
            </Text>
            <Button variant="secondary" compact label={t.connect} />
          </Row>
        </List>
        <Box pt={12}>
          <Row>
            <IconTile icon="download" />
            <Text weight="500" style={{ flex: 1 }}>
              {t.downloadData}
            </Text>
          </Row>
        </Box>
        <Overline color="red700">{t.dangerZone}</Overline>
        <Row onPress={() => router.push('/settings/delete-account')}>
          <IconTile icon="trash" tone="red" />
          <Text weight="500" color="red700" style={{ flex: 1 }}>
            {t.deleteAccount}
          </Text>
          <ChevronEnd color="red700" />
        </Row>
        <BottomInset />
      </Body>
    </Screen>
  );
}
