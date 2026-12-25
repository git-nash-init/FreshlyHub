import { Button, Icon, Sheet, Tap, Text, radius, spacing, useTheme, useToast } from '@freshlyhub/ui-native';
import { useState } from 'react';
import { View } from 'react-native';
import { EMERGENCY_NUMBER, SUPPORT_PHONE } from '@/lib/constants';
import { callNumber } from '@/lib/links';
import { useLocalStore } from '@/store/local';
import { Notice, TOUCH } from './ui';

/** Emergency help: 112, partner support, saved contacts and location sharing. */
export function SosSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const toast = useToast();
  const contacts = useLocalStore((s) => s.emergencyContacts);
  const [sharing, setSharing] = useState(false);

  const call = async (phone: string) => {
    const ok = await callNumber(phone);
    if (!ok) toast(`This device cannot place calls. Dial ${phone} from a phone.`, { tone: 'error' });
  };

  return (
    <Sheet visible={visible} onClose={onClose} title="Emergency help">
      <Text variant="bodyMd" color="body" style={{ marginBottom: spacing.base }}>
        If you are hurt or in danger, call 112 first. Your delivery can wait.
      </Text>
      <View style={{ gap: spacing.md }}>
        <Button title={`Call ${EMERGENCY_NUMBER}, emergency services`} icon="Siren" variant="danger" onPress={() => call(EMERGENCY_NUMBER)} style={{ height: 60 }} />
        <Button title="Call partner support" icon="Headset" variant="secondary" onPress={() => call(SUPPORT_PHONE)} />
        {contacts.slice(0, 2).map((c) => (
          <Button key={c.id} title={`Call ${c.name}`} icon="PhoneCall" variant="secondary" onPress={() => call(c.phone)} />
        ))}
        <Button
          title={sharing ? 'Stop sharing my location' : 'Share my live location'}
          icon="MapPin"
          variant="secondary"
          onPress={() => {
            setSharing((v) => !v);
            toast(sharing ? 'Location sharing stopped.' : 'Location sharing is on for this delivery.');
          }}
        />
        <View accessibilityLiveRegion="polite">
          <Notice
            tone={sharing ? 'success' : 'info'}
            text={
              sharing
                ? 'Sharing is on. Demo build: nothing is actually sent. In the live app your location goes to FreshlyHub support and your emergency contacts until you stop.'
                : 'Demo build: location sharing is not connected, so nothing is sent from this phone.'
            }
          />
        </View>
      </View>
    </Sheet>
  );
}

/** Always-visible emergency control for the header of delivery screens. */
export function SosButton({ onPress }: { onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Tap
      onPress={onPress}
      hitSlop={0}
      haptics="medium"
      label="Emergency help"
      style={{ height: TOUCH, paddingHorizontal: spacing.md, borderRadius: radius.full, borderWidth: 1.5, borderColor: colors.error, backgroundColor: colors.errorTint, flexDirection: 'row', alignItems: 'center', gap: 6 }}
    >
      <Icon name="Siren" size={22} color={colors.error} weight="fill" />
      <Text variant="titleSm" color="error">
        Emergency
      </Text>
    </Tap>
  );
}
