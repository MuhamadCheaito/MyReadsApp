import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Box } from '@/components/box';
import { Button } from '@/components/button';
import { OptionCard, SwitchRow } from '@/components/controls';
import { Alert, Badge, Card, IconTile, InitialTile } from '@/components/display';
import { Field, Input } from '@/components/fields';
import { ChevronEnd } from '@/components/icon';
import { Dialog, Overlay, useOverlay } from '@/components/overlay';
import { ActionBar, Body, BottomInset, Header, Screen } from '@/components/screen';
import { List, Row } from '@/components/section';
import { Text } from '@/components/text';
import { externalStoreDraft } from '@/fixtures/forms';
import { useI18n } from '@/i18n';
import { goBack, useVariant } from '@/lib/navigation';
import { shopView } from '@/lib/shop';
import type { IconName } from '@/theme/icon-paths';

type Mode = 'none' | 'external' | 'native';
type SettingsParams = { id: string; mode?: Mode; shop?: 'none' };

export default function ShopSettingsScreen() {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const { id, mode: initialMode, shop: shopState } = useLocalSearchParams<SettingsParams>();
  const hasShop = shopState !== 'none';
  const [mode, setMode] = useState<Mode>(initialMode ?? (hasShop ? 'native' : 'none'));
  const { overlay, open, close } = useOverlay<'closeShop'>();
  const back = () => goBack({ pathname: '/club/[id]', params: { id } });
  const modes: { value: Mode; icon: IconName; title: string; detail: string }[] = [
    { value: 'none', icon: 'x', title: t.sh_mode_none, detail: t.sh_mode_noneD },
    { value: 'external', icon: 'external', title: t.sh_mode_ext, detail: t.sh_mode_extD },
    { value: 'native', icon: 'store', title: t.sh_mode_native, detail: t.sh_mode_nativeD },
  ];
  return (
    <Screen>
      <Header border title={t.sh_clubShop} onBack={back} />
      <Body px={20} pt={16} pb={24} gap={16}>
        <Text color="n600">{t.sh_optionalIntro}</Text>
        <Box gap={8}>
          {modes.map((item) => (
            <OptionCard
              key={item.value}
              icon={item.icon}
              title={item.title}
              subtitle={item.detail}
              selected={mode === item.value}
              onPress={() => setMode(item.value)}
            />
          ))}
        </Box>
        {mode === 'none' && <Alert tone="info" icon="info" text={t.sh_noneNote} />}
        {mode === 'external' && <ExternalStoreForm />}
        {mode === 'native' && hasShop && (
          <ExistingShop clubId={id} onCloseShop={() => open('closeShop')} />
        )}
        {mode === 'native' && !hasShop && (
          <Card tone="soft">
            <Text variant="h3">{t.sh_setupT}</Text>
            <Text color="n600">{t.sh_setupB}</Text>
            <Button
              label={t.sh_startSetup}
              onPress={() =>
                router.push({ pathname: '/club/[id]/shop-setup', params: { id, shop: 'none' } })
              }
            />
          </Card>
        )}
        <BottomInset />
      </Body>
      {mode !== 'native' && (
        <ActionBar>
          <Button grow label={t.save} onPress={back} />
        </ActionBar>
      )}
      <Overlay visible={!!overlay} onClose={close}>
        <Dialog
          regular
          title={fmt(t.sh_closeShopT, { s: shopView(id, i18n).name })}
          body={t.sh_closeShopB}
          confirmLabel={t.sh_closeShop}
          onCancel={close}
          onConfirm={close}
        />
      </Overlay>
    </Screen>
  );
}

function ExternalStoreForm() {
  const { t } = useI18n();
  const variant = useVariant();
  const invalid = variant === 'error';
  const filled = invalid || variant === 'filled';
  const [name, setName] = useState(filled ? externalStoreDraft.name : '');
  const [url, setUrl] = useState(
    invalid ? 'hamrastreetbooks' : filled ? externalStoreDraft.url : '',
  );
  const [visible, setVisible] = useState(true);
  return (
    <Box gap={12} pt={4}>
      <Field label={t.sh_storeName}>
        <Input defaultValue={name} onChangeText={setName} placeholder={t.sh_storeNamePh} />
      </Field>
      <Field label={t.sh_storeUrl} error={invalid && t.eUrl} help={t.sh_urlHelp}>
        <Input
          ltr
          icon="link"
          invalid={invalid}
          defaultValue={url}
          onChangeText={setUrl}
          placeholder="https://"
          keyboardType="url"
        />
      </Field>
      <Text variant="label">{t.sh_previewAs}</Text>
      <Card gap={10} style={{ padding: 14 }}>
        <Box row gap={12}>
          <IconTile icon="store" tone="indigo" />
          <Box fill gap={4}>
            <Text variant="cap" color="n600">
              {t.sh_clubStore}
            </Text>
            <Text weight="600" dir="auto">
              {name || t.sh_storeNamePh}
            </Text>
            <Text variant="cap" color="n600">
              {url.replace(/^https?:\/\//, '').split('/')[0] || 'yourstore.com'}
            </Text>
          </Box>
        </Box>
        <Button variant="secondary" compact disabled icon="external" label={t.sh_visitStore} />
      </Card>
      <SwitchRow
        title={t.sh_showLink}
        subtitle={t.sh_showLinkD}
        on={visible}
        onPress={() => setVisible(!visible)}
      />
      <Alert tone="info" icon="info" text={t.sh_extDisclaimer} />
    </Box>
  );
}

function ExistingShop({ clubId, onCloseShop }: { clubId: string; onCloseShop: () => void }) {
  const i18n = useI18n();
  const { t } = i18n;
  const shop = shopView(clubId, i18n);
  const [visible, setVisible] = useState(true);
  const setup = (step: number) => () =>
    router.push({ pathname: '/club/[id]/shop-setup', params: { id: clubId, step: String(step) } });
  const sections: { icon: IconName; title: string; detail?: string; step: number }[] = [
    { icon: 'store', title: t.sh_shopDetails, step: 1 },
    {
      icon: 'truck',
      title: t.sh_currencyDelivery,
      detail: `${shop.currency} · ${shop.deliverySummary}`,
      step: 2,
    },
    { icon: 'card', title: t.sh_payments, step: 3 },
    { icon: 'book', title: t.sh_policies, step: 4 },
  ];
  return (
    <>
      <Card row gap={12}>
        <InitialTile initial={shop.logo} bg={shop.color} size={52} borderRadius={12} />
        <Box fill gap={4}>
          <Text variant="h3" dir="auto">
            {shop.name}
          </Text>
          <Badge
            self="flex-start"
            tone={visible ? 'green' : 'neutral'}
            label={visible ? t.sh_live : t.sh_hidden}
          />
        </Box>
      </Card>
      <List card>
        {sections.map((section) => (
          <Row key={section.step} onPress={setup(section.step)}>
            <IconTile icon={section.icon} />
            <Box fill>
              <Text weight="500">{section.title}</Text>
              {section.detail && (
                <Text variant="cap" color="n600">
                  {section.detail}
                </Text>
              )}
            </Box>
            {section.step === 3 ? <Badge tone="green" label={t.sh_payConnected} /> : <ChevronEnd />}
          </Row>
        ))}
      </List>
      <SwitchRow
        title={t.sh_visible}
        subtitle={t.sh_visibleD}
        on={visible}
        onPress={() => setVisible(!visible)}
      />
      <Box gap={12}>
        <Button
          icon="chart"
          label={t.sh_sellerDash}
          onPress={() => router.push({ pathname: '/club/[id]/shop-admin', params: { id: clubId } })}
        />
        <Button variant="danger" label={t.sh_closeShop} onPress={onCloseShop} />
      </Box>
    </>
  );
}
