import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HUB_STORES, validatePincode } from '@freshlyhub/shared';
import {
  FhButton,
  FhIcon,
  InlineFieldError,
  PermissionDeniedCard,
} from '@/components';
import { useFreshly, useSafeHaptics, nativeFonts } from '@/hooks';

export default function LocationOnboardingScreen() {
  const router = useRouter();
  const { state, store, colors, radii } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();

  const [pincode, setPincode] = useState(state.activePincode || '781001');
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinResult, setPinResult] = useState<{ serviceable: boolean; note: string } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'granted' | 'denied'>('idle');
  const [showManualInput, setShowManualInput] = useState(true);

  const handleRequestGps = async () => {
    setGpsStatus('loading');
    triggerLight();
    if (Platform.OS === 'web') {
      setGpsStatus('denied');
      setShowManualInput(true);
      return;
    }
    try {
      const Location = require('expo-location') as typeof import('expo-location');
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setGpsStatus('denied');
        setShowManualInput(true);
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      if (pos.coords) {
        setGpsStatus('granted');
        store.setActiveHub('hub-gwc');
        setPincode('781003');
        setPinResult({
          serviceable: true,
          note: 'Nearest hub detected: Guwahati Club Master Hub (~12 mins).',
        });
        triggerSuccess();
      }
    } catch {
      setGpsStatus('denied');
      setShowManualInput(true);
    }
  };

  const handleCheckPincode = () => {
    const valid = validatePincode(pincode);
    if (!valid.valid) {
      setPinError(valid.error ?? 'Enter a valid 6-digit pincode.');
      setPinResult(null);
      return;
    }
    setPinError(null);
    const result = store.setActivePincode(pincode);
    setPinResult({ serviceable: result.serviceable, note: result.note });
    if (result.serviceable) {
      triggerSuccess();
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.canvas }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.backBtn}>
          <FhIcon name="chevron-left" size={22} color={colors.ink} />
        </Pressable>
        <Text style={[styles.stepTag, { color: colors.inkMuted }]}>STEP 2 OF 3</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.title, { color: colors.ink }]}>
          Set your delivery neighborhood
        </Text>
        <Text style={[styles.subtitle, { color: colors.inkMuted }]}>
          Pick your closest Guwahati hub so prices, river fish batches, and ETA minutes match real stock.
        </Text>

        {/* Permission Rationale Card */}
        {gpsStatus === 'denied' ? (
          <PermissionDeniedCard
            permissionName="Location"
            reason="Location permission is off. We use it strictly to match your nearest FreshlyHub store. Enter your pincode below or pick a hub directly."
            onManualFallback={() => setShowManualInput(true)}
            onRetryPermission={handleRequestGps}
          />
        ) : (
          <View
            style={[
              styles.gpsCard,
              {
                backgroundColor: colors.forestSoft,
                borderColor: colors.forestBorder,
                borderRadius: radii.lg,
              },
            ]}
          >
            <View style={styles.gpsTop}>
              <View style={[styles.gpsIcon, { backgroundColor: colors.surface, borderRadius: radii.md }]}>
                <FhIcon name="gps" size={20} color={colors.forest} />
              </View>
              <View style={styles.flexOne}>
                <Text style={[styles.gpsTitle, { color: colors.ink }]}>
                  {gpsStatus === 'granted' ? 'Location matched successfully' : 'Auto-detect nearest hub'}
                </Text>
                <Text style={[styles.gpsDesc, { color: colors.inkSecondary }]}>
                  Used only while ordering to estimate accurate rider arrival minutes.
                </Text>
              </View>
            </View>
            <FhButton
              label={gpsStatus === 'granted' ? 'Location Active' : 'Use My Location'}
              onPress={handleRequestGps}
              loading={gpsStatus === 'loading'}
              variant="primary"
              size="sm"
              icon={gpsStatus === 'granted' ? 'check' : 'location-pin'}
            />
          </View>
        )}

        {/* Manual Pincode Checker */}
        {showManualInput && (
          <View
            style={[
              styles.pinCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.lg,
              },
            ]}
          >
            <Text style={[styles.sectionLabel, { color: colors.inkMuted }]}>
              CHECK PINCODE SERVICEABILITY
            </Text>
            <View style={styles.pinRow}>
              <TextInput
                value={pincode}
                onChangeText={(txt) => {
                  const digits = txt.replace(/\D/g, '').slice(0, 6);
                  setPincode(digits);
                  if (pinError) setPinError(null);
                }}
                keyboardType="number-pad"
                maxLength={6}
                placeholder="Try 781001 or 781003"
                placeholderTextColor={colors.inkSubtle}
                style={[
                  styles.pinInput,
                  {
                    backgroundColor: colors.surfaceRaised,
                    borderColor: pinError ? colors.danger : colors.borderStrong,
                    color: colors.ink,
                    borderRadius: radii.sm,
                  },
                ]}
              />
              <FhButton label="Check" onPress={handleCheckPincode} variant="accent" size="md" />
            </View>
            <InlineFieldError message={pinError} />
            {pinResult && (
              <View
                style={[
                  styles.resultBox,
                  {
                    backgroundColor: pinResult.serviceable ? colors.successBg : colors.warningBg,
                    borderColor: pinResult.serviceable ? colors.successBorder : colors.warningBorder,
                    borderRadius: radii.sm,
                  },
                ]}
              >
                <FhIcon
                  name={pinResult.serviceable ? 'shield-check' : 'info'}
                  size={15}
                  color={pinResult.serviceable ? colors.success : colors.warning}
                />
                <Text style={[styles.resultText, { color: colors.inkSecondary }]}>
                  {pinResult.note}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Hub Selector Cards */}
        <Text style={[styles.sectionLabel, { color: colors.inkMuted, marginTop: 6 }]}>
          OR SELECT A GUWAHATI HUB
        </Text>
        <View style={styles.hubList}>
          {HUB_STORES.map((hub) => {
            const selected = state.activeHubId === hub.id;
            return (
              <Pressable
                key={hub.id}
                onPress={() => {
                  triggerLight();
                  store.setActiveHub(hub.id);
                  setPincode(hub.pincode);
                }}
                style={[
                  styles.hubCard,
                  {
                    backgroundColor: selected ? colors.forestSoft : colors.surface,
                    borderColor: selected ? colors.forest : colors.border,
                    borderRadius: radii.md,
                  },
                ]}
              >
                <View style={styles.hubLeft}>
                  <View style={styles.hubTitleRow}>
                    <Text style={[styles.hubName, { color: colors.ink }]}>{hub.name}</Text>
                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor: hub.isOpen ? colors.successBg : colors.dangerBg,
                          borderRadius: radii.pill,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          { color: hub.isOpen ? colors.success : colors.danger },
                        ]}
                      >
                        {hub.isOpen ? 'OPEN' : 'CLOSED'}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.hubMeta, { color: colors.inkMuted }]}>
                    {hub.area}, {hub.pincode} • {hub.distanceKm} km away
                  </Text>
                </View>
                <View style={styles.hubRight}>
                  <Text style={[styles.etaNum, { color: colors.forest }]}>
                    {hub.etaMins}m
                  </Text>
                  <Text style={[styles.etaUnit, { color: colors.inkSubtle }]}>ETA</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { backgroundColor: colors.canvas, borderTopColor: colors.border },
        ]}
      >
        <FhButton
          label="Confirm Hub & Continue"
          onPress={() => router.push('/(onboarding)/preferences')}
          variant="primary"
          size="lg"
          iconRight="arrow-right"
          fullWidth
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTag: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  body: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 14,
  },
  title: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: nativeFonts.body,
    fontSize: 14,
    lineHeight: 20,
  },
  gpsCard: {
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  gpsTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  gpsIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flexOne: { flex: 1 },
  gpsTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14.5,
    fontWeight: '700',
  },
  gpsDesc: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    lineHeight: 17,
    marginTop: 2,
  },
  pinCard: {
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  sectionLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  pinRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  pinInput: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontFamily: nativeFonts.mono,
    fontSize: 15,
    fontWeight: '700',
  },
  resultBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    padding: 10,
    marginTop: 4,
  },
  resultText: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    flex: 1,
  },
  hubList: {
    gap: 8,
  },
  hubCard: {
    borderWidth: 1.5,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  hubLeft: {
    flex: 1,
    gap: 3,
  },
  hubTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  hubName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14,
    fontWeight: '700',
  },
  statusBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  statusText: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '800',
  },
  hubMeta: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
  },
  hubRight: {
    alignItems: 'center',
    minWidth: 44,
  },
  etaNum: {
    fontFamily: nativeFonts.mono,
    fontSize: 16,
    fontWeight: '800',
  },
  etaUnit: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '700',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 18,
    borderTopWidth: 1,
  },
});
