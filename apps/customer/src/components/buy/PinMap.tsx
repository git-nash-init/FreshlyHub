import { IconButton, Row, Tap, Text, spacing } from '@freshlyhub/ui-native';
import { useState } from 'react';
import { View, type GestureResponderEvent } from 'react-native';
import { MiniMap, type MapPoint } from '@/components/MiniMap';
import { MAP_CANVAS, clampPin } from './geo';

/** How far one press of an arrow moves the pin, as a share of the map. */
const NUDGE = 0.04;

/**
 * The drawn map with a pin the customer can place: tap anywhere on the map to
 * move it there, or use the arrows to nudge it (which also works with a screen reader).
 */
export function PinMap({ pin, onChange, height = 260 }: { pin: MapPoint; onChange: (pin: MapPoint) => void; height?: number }) {
  const [box, setBox] = useState({ width: 0, height: 0 });

  const moveTo = (e: GestureResponderEvent) => {
    if (!box.width || !box.height) return;
    // The map artwork is scaled to cover the box and centred, so undo that to get map units.
    const scale = Math.max(box.width / MAP_CANVAS.width, box.height / MAP_CANVAS.height);
    const offsetX = (box.width - MAP_CANVAS.width * scale) / 2;
    const offsetY = (box.height - MAP_CANVAS.height * scale) / 2;
    onChange(clampPin({ x: (e.nativeEvent.locationX - offsetX) / (MAP_CANVAS.width * scale), y: (e.nativeEvent.locationY - offsetY) / (MAP_CANVAS.height * scale) }));
  };
  const nudge = (dx: number, dy: number) => onChange(clampPin({ x: pin.x + dx, y: pin.y + dy }));

  return (
    <View style={{ gap: spacing.md }}>
      <Tap
        feedback="none"
        haptics="select"
        hitSlop={0}
        onPress={moveTo}
        onLayout={(e) => setBox({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
        label="Map preview. Tap to move the pin."
      >
        {/* Touches land on the Tap itself so the tap position is measured from the map's corner. */}
        <View pointerEvents="none">
          <MiniMap height={height} pin={pin} />
        </View>
      </Tap>
      <Row justify="space-between">
        <Text variant="titleSm" style={{ flex: 1 }}>
          Move pin
        </Text>
        <Row gap="sm">
          <IconButton icon="ArrowLeft" label="Move pin left" variant="soft" size={44} onPress={() => nudge(-NUDGE, 0)} />
          <IconButton icon="ArrowUp" label="Move pin up" variant="soft" size={44} onPress={() => nudge(0, -NUDGE)} />
          <IconButton icon="ArrowDown" label="Move pin down" variant="soft" size={44} onPress={() => nudge(0, NUDGE)} />
          <IconButton icon="ArrowRight" label="Move pin right" variant="soft" size={44} onPress={() => nudge(NUDGE, 0)} />
        </Row>
      </Row>
    </View>
  );
}
