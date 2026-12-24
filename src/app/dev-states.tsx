import { type Href, Redirect, router } from 'expo-router';

import { Badge } from '@/components/display';
import { ChevronEnd } from '@/components/icon';
import { Body, BottomInset, Header, Screen } from '@/components/screen';
import { List, Overline, Row } from '@/components/section';
import { Text } from '@/components/text';
import { designStates } from '@/fixtures/design-states';
import { goBack } from '@/lib/navigation';

/** Development-only index of the design inventory, for reviewing states that the flow rarely reaches. */
export default function DesignStatesScreen() {
  if (!__DEV__) return <Redirect href="/home" />;
  return (
    <Screen>
      <Header border title="Design states" onBack={() => goBack('/settings')} />
      <Body>
        {designStates.map((area) => (
          <List key={area.title}>
            {[
              <Overline key={area.title}>{area.title}</Overline>,
              ...area.states.map((state) => (
                <Row key={state.code} onPress={() => router.push(state.href as Href)}>
                  <Badge label={state.code} />
                  <Text style={{ flex: 1 }}>{state.name}</Text>
                  <ChevronEnd />
                </Row>
              )),
            ]}
          </List>
        ))}
        <BottomInset min={24} />
      </Body>
    </Screen>
  );
}
