import { useState } from 'react';

import { Box } from '@/components/box';
import { IconTile } from '@/components/display';
import { ChevronEnd, Icon } from '@/components/icon';
import { Overlay, useOverlay } from '@/components/overlay';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { List, Overline, Row } from '@/components/section';
import { ReportSheet } from '@/components/sheets/report-sheet';
import { Text } from '@/components/text';
import { supportEmail } from '@/fixtures/forms';
import { useI18n } from '@/i18n';
import { goBack } from '@/lib/navigation';

export default function HelpScreen() {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState<number | null>(0);
  const { overlay, open, close } = useOverlay<'report'>();
  const questions = [
    { question: t.faq1q, answer: t.faq1a },
    { question: t.faq2q, answer: t.faq2a },
    { question: t.faq3q, answer: t.faq3a },
  ];
  return (
    <Screen>
      <Header border title={t.helpFeedback} onBack={() => goBack('/settings')} />
      <Body>
        <Overline pt={16}>{t.faq}</Overline>
        <List>
          {questions.map(({ question, answer }, index) => {
            const isOpen = expanded === index;
            return (
              <Box key={question}>
                <Row onPress={() => setExpanded(isOpen ? null : index)}>
                  <Text weight="600" style={{ flex: 1 }}>
                    {question}
                  </Text>
                  <Icon name={isOpen ? 'minus' : 'plus'} size={20} color="ink" />
                </Row>
                {isOpen && (
                  <Text color="n600" style={{ paddingHorizontal: 20, paddingBottom: 14 }}>
                    {answer}
                  </Text>
                )}
              </Box>
            );
          })}
        </List>
        <List style={{ paddingTop: 16 }}>
          <Row>
            <IconTile icon="mail" tone="orange" />
            <Box fill>
              <Text weight="500">{t.contactSupport}</Text>
              <Text variant="cap" color="n600">
                {supportEmail}
              </Text>
            </Box>
          </Row>
          <Row onPress={() => open('report')}>
            <IconTile icon="flag" />
            <Text weight="500" style={{ flex: 1 }}>
              {t.reportProblem}
            </Text>
            <ChevronEnd />
          </Row>
        </List>
        <BottomInset min={16} />
      </Body>
      <Overlay visible={!!overlay} onClose={close}>
        <ReportSheet onClose={close} />
      </Overlay>
    </Screen>
  );
}
