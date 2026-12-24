import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Box } from '@/components/box';
import { Button, Tap } from '@/components/button';
import { Chip, ChipGroup, SwitchRow } from '@/components/controls';
import { Alert, Badge, Card, IconTile, InitialTile, Progress } from '@/components/display';
import { Field, HelpText, Input, TextArea } from '@/components/fields';
import { ActionBar, Body, Header, Screen } from '@/components/screen';
import { ShopBanner } from '@/components/shop-banner';
import { Text } from '@/components/text';
import { UploadTile } from '@/components/upload-tile';
import { shopDraft } from '@/fixtures/forms';
import { regions } from '@/fixtures/shops';
import { useI18n } from '@/i18n';
import { goBack } from '@/lib/navigation';
import { useToggleSet } from '@/lib/use-toggle-set';
import { colors } from '@/theme/tokens';
import type { RegionId } from '@/types';

const STEPS = 5;
const bannerColors = ['#7A2E3A', '#1F4E5A', '#4F5D2F', '#374151'];
const currencies = [
  ['USD', 'US$ · USD'],
  ['LBP', 'ل.ل · LBP'],
  ['EUR', '€ · EUR'],
];
const feeOnly = { ltr: true, prefix: 'US$', keyboardType: 'decimal-pad' } as const;

export default function ShopSetupScreen() {
  const { t, fmt, loc } = useI18n();
  const params = useLocalSearchParams<{ id: string; step?: string; shop?: 'none'; v?: string }>();
  const [step, setStep] = useState(Number(params.step ?? 1));
  const [color, setColor] = useState(bannerColors[0]);
  const [currency, setCurrency] = useState('USD');
  const [regionIds, toggleRegion] = useToggleSet<RegionId>(['lb']);
  const [delivers, setDelivers] = useState(true);
  const [pickup, setPickup] = useState(true);
  const [acceptsCash, setAcceptsCash] = useState(true);
  const [connected, setConnected] = useState(params.shop !== 'none' || params.v === 'filled');
  const titles = [t.sh_st1, t.sh_st2, t.sh_st3, t.sh_st4, t.sh_st5];
  const logo = shopDraft.name.slice(0, 1);
  const checks = [
    { label: t.sh_chk1, done: true },
    { label: t.sh_chk2, done: delivers || pickup },
    { label: connected ? t.sh_chk3 : t.sh_chk3no, done: connected },
    { label: t.sh_chk4, done: true },
  ];

  return (
    <Screen>
      <Header
        border
        close
        title={t.sh_setupShop}
        onBack={() => goBack({ pathname: '/club/[id]/shop-settings', params: { id: params.id } })}
        right={
          <Text variant="cap" color="n600" style={{ paddingEnd: 14 }}>
            {fmt(t.sh_step, { a: step, b: STEPS })}
          </Text>
        }
      />
      <Progress percent={(step / STEPS) * 100} height={4} square />
      <Body px={20} pt={16} pb={24} gap={16}>
        <Text variant="h2" accessibilityRole="header">
          {titles[step - 1]}
        </Text>
        {step === 1 && (
          <>
            <Field label={t.sh_shopName}>
              <Input defaultValue={shopDraft.name} maxLength={40} />
            </Field>
            <Field label={t.description}>
              <TextArea rows={3} defaultValue={shopDraft.description} />
            </Field>
            <Field label={t.sh_logoBanner}>
              <Box row gap={12}>
                <InitialTile initial={logo} bg={color} size={64} borderRadius={12} />
                <UploadTile icon="image" label={t.sh_uploadLogo} />
              </Box>
              <Box row gap={8}>
                {bannerColors.map((value) => (
                  <Tap
                    key={value}
                    accessibilityRole="radio"
                    accessibilityLabel={t.sh_bannerColour}
                    accessibilityState={{ selected: value === color }}
                    onPress={() => setColor(value)}
                    style={[styles.swatchRing, value === color && { borderColor: colors.i500 }]}>
                    <View style={[styles.swatch, { backgroundColor: value }]} />
                  </Tap>
                ))}
              </Box>
            </Field>
            <Field label={t.sh_contactEmail}>
              <Input ltr defaultValue={shopDraft.email} keyboardType="email-address" />
            </Field>
            <Field label={t.sh_phone} optional>
              <Input ltr defaultValue={shopDraft.phone} keyboardType="phone-pad" />
            </Field>
          </>
        )}
        {step === 2 && (
          <>
            <Field label={t.sh_currency} help={t.sh_currencyHelp}>
              <ChipGroup>
                {currencies.map(([value, label]) => (
                  <Chip
                    key={value}
                    check
                    label={label}
                    selected={currency === value}
                    onPress={() => setCurrency(value)}
                  />
                ))}
              </ChipGroup>
            </Field>
            <Field label={t.sh_regions}>
              <ChipGroup>
                {(Object.keys(regions) as RegionId[]).map((id) => (
                  <Chip
                    key={id}
                    check
                    label={loc(regions[id])}
                    selected={regionIds.includes(id)}
                    onPress={() => toggleRegion(id)}
                  />
                ))}
              </ChipGroup>
            </Field>
            <SwitchRow
              title={t.sh_offerDelivery}
              subtitle={t.sh_offerDeliveryD}
              on={delivers}
              onPress={() => setDelivers(!delivers)}
            />
            {delivers && (
              <Field label={t.sh_deliveryFee} style={{ width: 200 }}>
                <Input {...feeOnly} defaultValue={shopDraft.fee} />
              </Field>
            )}
            <SwitchRow
              title={t.sh_offerPickup}
              subtitle={t.sh_offerPickupD}
              on={pickup}
              onPress={() => setPickup(!pickup)}
            />
            {pickup && (
              <Field label={t.sh_pickupAt}>
                <Input defaultValue={shopDraft.pickup} />
              </Field>
            )}
          </>
        )}
        {step === 3 && (
          <>
            <Card gap={12}>
              <Box row gap={12}>
                <IconTile icon="card" />
                <Box fill gap={4}>
                  <Text weight="600">{t.sh_payAccount}</Text>
                  <Badge
                    self="flex-start"
                    tone={connected ? 'green' : 'amber'}
                    label={connected ? t.sh_payConnected : t.sh_payNotConnected}
                  />
                </Box>
              </Box>
              <Text variant="cap" color="n600">
                {t.sh_payAccountD}
              </Text>
              {!connected && (
                <Button
                  variant="secondary"
                  icon="link"
                  label={t.sh_connectPay}
                  onPress={() => setConnected(true)}
                />
              )}
            </Card>
            <SwitchRow
              title={t.sh_acceptCod}
              subtitle={t.sh_acceptCodD}
              on={acceptsCash}
              onPress={() => setAcceptsCash(!acceptsCash)}
            />
            <Alert tone="info" icon="info" text={t.sh_noRealPay} />
          </>
        )}
        {step === 4 && (
          <>
            <Field label={t.sh_shippingInfo}>
              <TextArea rows={3} defaultValue={shopDraft.shipping} />
            </Field>
            <Field label={t.sh_returnsInfo}>
              <TextArea rows={3} defaultValue={shopDraft.returns} />
            </Field>
            <Alert tone="info" icon="box" text={t.sh_physicalOnly} />
          </>
        )}
        {step === 5 && (
          <>
            <Text color="n600">{t.sh_previewB}</Text>
            <ShopBanner
              logo={logo}
              color={color}
              name={shopDraft.name}
              detail={shopDraft.description}
            />
            <Box gap={8}>
              {checks.map((check) => (
                <HelpText
                  key={check.label}
                  icon={check.done ? 'checkCircle' : 'alert'}
                  tone={check.done ? 'success' : 'muted'}>
                  {check.label}
                </HelpText>
              ))}
            </Box>
            <Alert tone="warn" icon="eyeOff" text={t.sh_publishNote} />
          </>
        )}
      </Body>
      <ActionBar>
        {step > 1 && (
          <Button variant="secondary" grow label={t.back} onPress={() => setStep(step - 1)} />
        )}
        {step < STEPS ? (
          <Button grow label={t.continue} onPress={() => setStep(step + 1)} />
        ) : (
          <Button
            grow
            icon="store"
            label={t.sh_publish}
            onPress={() =>
              router.replace({ pathname: '/club/[id]/shop-admin', params: { id: params.id } })
            }
          />
        )}
      </ActionBar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  swatchRing: { padding: 2, borderWidth: 2, borderColor: 'transparent', borderRadius: 15 },
  swatch: { width: 40, height: 40, borderRadius: 11 },
});
