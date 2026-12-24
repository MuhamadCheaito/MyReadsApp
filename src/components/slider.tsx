import { useState } from 'react';
import { type GestureResponderEvent, View } from 'react-native';

import { useI18n } from '@/i18n';
import { colors } from '@/theme/tokens';

const THUMB = 22;

export function Slider({
  value,
  max,
  label,
  onChange,
}: {
  value: number;
  max: number;
  label: string;
  onChange: (value: number) => void;
}) {
  const { rtl } = useI18n();
  const [width, setWidth] = useState(0);
  const share = Math.min(1, Math.max(0, value / max));

  const move = ({ nativeEvent }: GestureResponderEvent) => {
    if (!width) return;
    const x = rtl ? width - nativeEvent.locationX : nativeEvent.locationX;
    onChange(Math.round(Math.min(1, Math.max(0, x / width)) * max));
  };

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max, now: value }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent }) =>
        onChange(
          Math.min(max, Math.max(0, value + (nativeEvent.actionName === 'increment' ? 1 : -1))),
        )
      }
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={move}
      onResponderMove={move}
      style={{ height: 44, justifyContent: 'center' }}>
      <View
        pointerEvents="none"
        style={{ height: 6, borderRadius: 3, backgroundColor: colors.i100 }}>
        <View
          style={{
            width: `${share * 100}%`,
            height: 6,
            borderRadius: 3,
            backgroundColor: colors.i600,
          }}
        />
      </View>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          start: share * Math.max(0, width - THUMB),
          width: THUMB,
          height: THUMB,
          borderRadius: THUMB / 2,
          backgroundColor: colors.i600,
        }}
      />
    </View>
  );
}
