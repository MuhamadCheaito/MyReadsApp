import { type Href, router } from 'expo-router';

import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { OptionCard, Segmented } from '@/components/controls';
import { IconTile } from '@/components/display';
import { HelpText } from '@/components/fields';
import { ChevronEnd } from '@/components/icon';
import { Dialog, Overlay, Sheet, useOverlay } from '@/components/overlay';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { List, Overline, Row } from '@/components/section';
import { Text } from '@/components/text';
import { useRouteToast, useToast } from '@/components/toast';
import { formDefaults } from '@/fixtures/forms';
import { createI18n, useI18n } from '@/i18n';
import { goalView } from '@/lib/goal';
import { goBack } from '@/lib/navigation';
import { type TextScale, usePreferences } from '@/store/preferences';
import type { IconName } from '@/theme/icon-paths';
import type { Lang } from '@/types';

type SettingProps = {
  icon: IconName;
  label: string;
  value?: string;
  detail?: string;
  onPress: () => void;
};

function Setting({ icon, label, value, detail, onPress }: SettingProps) {
  return (
    <Row onPress={onPress}>
      <IconTile icon={icon} />
      <Box fill>
        <Text weight="500">{label}</Text>
        {detail && (
          <Text variant="cap" color="n600">
            {detail}
          </Text>
        )}
      </Box>
      {value && (
        <Text color="n600" style={{ flexShrink: 1 }}>
          {value}
        </Text>
      )}
      <ChevronEnd />
    </Row>
  );
}

export default function SettingsScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const textScale = usePreferences((state) => state.textScale);
  const { overlay, open, close } = useOverlay<'language' | 'textSize' | 'signOut'>();
  useRouteToast();
  const to = (href: Href) => () => router.push(href);
  const sizeNames: Record<TextScale, string> = {
    1: t.tsDefault,
    1.15: t.tsLarge,
    1.3: t.tsLargest,
  };
  return (
    <Screen>
      <Header border title={t.settings} onBack={() => goBack('/profile')} />
      <Body>
        <Overline pt={16}>{t.prefs}</Overline>
        <List>
          <Setting
            icon="globe"
            label={t.appLanguage}
            value={t.langName}
            onPress={() => open('language')}
          />
          <Setting
            icon="textSize"
            label={t.textSize}
            value={sizeNames[textScale]}
            onPress={() => open('textSize')}
          />
          <Setting icon="bell" label={t.notifications} onPress={to('/settings/notifications')} />
          <Setting icon="shield" label={t.privacy} onPress={to('/settings/privacy')} />
          <Setting
            icon="target"
            label={t.readingGoal}
            value={goalView(i18n).row}
            onPress={to({ pathname: '/library', params: { view: 'stats' } })}
          />
        </List>
        <Overline>{t.account}</Overline>
        <Setting
          icon="user"
          label={t.accountSettings}
          detail={formDefaults.email}
          onPress={to('/settings/account')}
        />
        <Overline>{t.support}</Overline>
        <List>
          <Setting icon="box" label={t.sh_ordersPurchases} onPress={to('/orders')} />
          <Setting icon="help" label={t.helpFeedback} onPress={to('/settings/help')} />
          <Row>
            <IconTile icon="info" />
            <Text weight="500" style={{ flex: 1 }}>
              {t.aboutApp}
            </Text>
            <Text variant="cap" color="n600">
              {t.version}
            </Text>
          </Row>
          {__DEV__ && (
            <Row onPress={to('/dev-states')}>
              <IconTile icon="list" />
              <Text weight="500" style={{ flex: 1 }}>
                Design states (development only)
              </Text>
              <ChevronEnd />
            </Row>
          )}
        </List>
        <Box px={20} pt={24} pb={24}>
          <Button
            variant="danger"
            icon="logout"
            iconFlip
            label={t.signOut}
            onPress={() => open('signOut')}
          />
        </Box>
        <BottomInset />
      </Body>
      <Overlay visible={!!overlay} onClose={close}>
        {overlay === 'language' && <LanguageSheet onClose={close} />}
        {overlay === 'textSize' && <TextSizeSheet onClose={close} />}
        {overlay === 'signOut' && (
          <Dialog
            title={t.signOutT}
            body={t.signOutB}
            confirmLabel={t.signOut}
            onCancel={close}
            onConfirm={() => {
              close();
              router.dismissTo('/start');
              router.push('/sign-in');
            }}
          />
        )}
      </Overlay>
    </Screen>
  );
}

function LanguageSheet({ onClose }: { onClose: () => void }) {
  const { t, lang } = useI18n();
  const setLang = usePreferences((state) => state.setLang);
  const showToast = useToast();
  const pick = (next: Lang) => {
    setLang(next);
    onClose();
    showToast(createI18n(next).t.langChanged);
  };
  return (
    <Sheet title={t.appLanguage} onClose={onClose} gap={8}>
      <OptionCard
        dir="ltr"
        title="English"
        subtitle="Left to right"
        selected={lang === 'en'}
        onPress={() => pick('en')}
      />
      <OptionCard
        dir="rtl"
        title="العربية"
        subtitle="من اليمين إلى اليسار"
        selected={lang === 'ar'}
        onPress={() => pick('ar')}
      />
      <HelpText icon="info" style={{ paddingTop: 4 }}>
        {t.langNote}
      </HelpText>
    </Sheet>
  );
}

function TextSizeSheet({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const textScale = usePreferences((state) => state.textScale);
  const setTextScale = usePreferences((state) => state.setTextScale);
  return (
    <Sheet title={t.textSize} onClose={onClose} gap={12}>
      <Segmented<TextScale>
        options={[
          { value: 1, label: t.tsDefault },
          { value: 1.15, label: t.tsLarge },
          { value: 1.3, label: t.tsLargest },
        ]}
        value={textScale}
        onChange={setTextScale}
      />
      <Text color="n600">{t.textSizeHelp}</Text>
    </Sheet>
  );
}
