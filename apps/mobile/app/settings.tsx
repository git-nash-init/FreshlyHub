import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { validateEmail, validatePhone } from '@freshlyhub/shared';
import type { Currency, Locale } from '@freshlyhub/shared';
import {
  FhButton,
  FhIcon,
  InlineFieldError,
  SuccessStateCard,
  UiStateOverlayBanner,
} from '@/components';
import { useFreshly, useSafeHaptics, nativeFonts } from '@/hooks';

const LANGUAGES: Array<{ code: Locale; label: string; native: string }> = [
  { code: 'en', label: 'EN', native: 'English' },
  { code: 'hi', label: 'HI', native: 'Hindi' },
  { code: 'bn', label: 'BN', native: 'Bengali' },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { state, store, colors, radii, isDark } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();

  const [name, setName] = useState(state.user.name);
  const [email, setEmail] = useState(state.user.email);
  const [phone, setPhone] = useState(state.user.phone);
  const [errors, setErrors] = useState<{ name?: string; email?: string; phone?: string }>({});
  const [savedBanner, setSavedBanner] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleSaveProfile = () => {
    const nextErr: typeof errors = {};
    if (name.trim().length < 2) nextErr.name = 'Enter your full name (at least 2 characters).';
    const eCheck = validateEmail(email);
    if (!eCheck.valid) nextErr.email = eCheck.error;
    const pCheck = validatePhone(phone);
    if (!pCheck.valid) nextErr.phone = pCheck.error;

    if (Object.keys(nextErr).length > 0) {
      setErrors(nextErr);
      setSavedBanner(false);
      return;
    }

    store.updateProfile({ name: name.trim(), email: email.trim(), phone: phone.trim() });
    setErrors({});
    setSavedBanner(true);
    triggerSuccess();
  };

  const handleDeleteAccount = async () => {
    triggerSuccess();
    setDeleteOpen(false);
    await store.signOut();
    router.replace('/(tabs)/account');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.sm }]}
        >
          <FhIcon name="chevron-left" size={20} color={colors.ink} />
        </Pressable>
        <View style={styles.flexOne}>
          <Text style={[styles.headerTitle, { color: colors.ink }]}>Profile & Settings</Text>
          <Text style={[styles.headerSub, { color: colors.inkMuted }]}>
            Preferences, language & theme
          </Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <UiStateOverlayBanner />

        {savedBanner && (
          <SuccessStateCard
            title="Profile updated"
            message="Your contact details have been saved across FreshlyHub."
            referenceId="PRF-SAVED"
            actionLabel="Done"
            onAction={() => setSavedBanner(false)}
          />
        )}

        {/* Profile Form */}
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>Profile Details</Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
          ]}
        >
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.inkSecondary }]}>FULL NAME</Text>
            <TextInput
              value={name}
              onChangeText={(t) => {
                setName(t);
                setErrors((p) => ({ ...p, name: undefined }));
              }}
              placeholder="Full name"
              placeholderTextColor={colors.inkSubtle}
              style={[
                styles.input,
                {
                  backgroundColor: colors.surfaceRaised,
                  borderColor: errors.name ? colors.danger : colors.borderStrong,
                  color: colors.ink,
                  borderRadius: radii.md,
                },
              ]}
            />
            <InlineFieldError message={errors.name} />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.inkSecondary }]}>EMAIL ADDRESS</Text>
            <TextInput
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                setErrors((p) => ({ ...p, email: undefined }));
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="name@example.com"
              placeholderTextColor={colors.inkSubtle}
              style={[
                styles.input,
                {
                  backgroundColor: colors.surfaceRaised,
                  borderColor: errors.email ? colors.danger : colors.borderStrong,
                  color: colors.ink,
                  borderRadius: radii.md,
                },
              ]}
            />
            <InlineFieldError message={errors.email} />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.inkSecondary }]}>MOBILE NUMBER</Text>
            <TextInput
              value={phone}
              onChangeText={(t) => {
                setPhone(t);
                setErrors((p) => ({ ...p, phone: undefined }));
              }}
              keyboardType="phone-pad"
              placeholder="10-digit mobile number"
              placeholderTextColor={colors.inkSubtle}
              style={[
                styles.input,
                {
                  backgroundColor: colors.surfaceRaised,
                  borderColor: errors.phone ? colors.danger : colors.borderStrong,
                  color: colors.ink,
                  borderRadius: radii.md,
                },
              ]}
            />
            <InlineFieldError message={errors.phone} />
          </View>

          <FhButton
            label="Save Profile Changes"
            variant="primary"
            size="md"
            icon="check"
            onPress={handleSaveProfile}
            fullWidth
          />
        </View>

        {/* Language & Currency */}
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>Region & Language</Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
          ]}
        >
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.inkSecondary }]}>LANGUAGE</Text>
            <View style={styles.segRow}>
              {LANGUAGES.map((lang) => {
                const active = state.locale === lang.code;
                return (
                  <Pressable
                    key={lang.code}
                    onPress={() => {
                      triggerLight();
                      store.setLocale(lang.code);
                    }}
                    style={[
                      styles.segBtn,
                      {
                        backgroundColor: active ? colors.forest : colors.surfaceRaised,
                        borderColor: active ? colors.forest : colors.border,
                        borderRadius: radii.md,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.segCode,
                        { color: active ? colors.inkOnDark : colors.ink },
                      ]}
                    >
                      {lang.label}
                    </Text>
                    <Text
                      style={[
                        styles.segNative,
                        { color: active ? 'rgba(247,246,240,0.82)' : colors.inkMuted },
                      ]}
                    >
                      {lang.native}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.inkSecondary }]}>CURRENCY</Text>
            <View style={styles.segRow}>
              {(['INR', 'USD'] as Currency[]).map((cur) => {
                const active = state.currency === cur;
                return (
                  <Pressable
                    key={cur}
                    onPress={() => {
                      triggerLight();
                      store.setCurrency(cur);
                    }}
                    style={[
                      styles.segBtn,
                      {
                        backgroundColor: active ? colors.forest : colors.surfaceRaised,
                        borderColor: active ? colors.forest : colors.border,
                        borderRadius: radii.md,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.segCode,
                        { color: active ? colors.inkOnDark : colors.ink },
                      ]}
                    >
                      {cur}
                    </Text>
                    <Text
                      style={[
                        styles.segNative,
                        { color: active ? 'rgba(247,246,240,0.82)' : colors.inkMuted },
                      ]}
                    >
                      {cur === 'INR' ? 'Indian Rupee' : 'US Dollar'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* Appearance & Performance */}
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>Display & Data</Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
          ]}
        >
          <View style={styles.switchRow}>
            <View style={styles.switchMeta}>
              <FhIcon name={isDark ? 'moon' : 'sun'} size={18} color={colors.forest} />
              <View style={styles.flexOne}>
                <Text style={[styles.switchTitle, { color: colors.ink }]}>
                  {isDark ? 'Dark Theme (Forest Night)' : 'Light Theme (Warm Cream)'}
                </Text>
                <Text style={[styles.switchSub, { color: colors.inkMuted }]}>
                  Switch canvas appearance anytime
                </Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={() => {
                triggerLight();
                store.toggleTheme();
              }}
              trackColor={{ true: colors.forest, false: colors.borderStrong }}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.switchRow}>
            <View style={styles.switchMeta}>
              <FhIcon name="wifi-off" size={18} color={colors.warning} />
              <View style={styles.flexOne}>
                <Text style={[styles.switchTitle, { color: colors.ink }]}>
                  Lite Mode (Low Data)
                </Text>
                <Text style={[styles.switchSub, { color: colors.inkMuted }]}>
                  Pause product photos on slow mobile networks
                </Text>
              </View>
            </View>
            <Switch
              value={state.liteMode}
              onValueChange={(v) => {
                triggerLight();
                store.setLiteMode(v);
              }}
              trackColor={{ true: colors.vermilion, false: colors.borderStrong }}
            />
          </View>
        </View>

        {/* App Info & Maintenance Preview */}
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>App Info</Text>
        <View
          style={[
            styles.listCard,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
          ]}
        >
          <View style={[styles.infoRow, { borderBottomColor: colors.border, borderBottomWidth: 1 }]}>
            <Text style={[styles.infoLabel, { color: colors.inkSecondary }]}>Version</Text>
            <Text style={[styles.infoValue, { color: colors.forest }]}>2.0.0</Text>
          </View>
          <Pressable
            onPress={() => router.push('/maintenance')}
            style={[styles.infoRow, { borderBottomColor: colors.border, borderBottomWidth: 1 }]}
          >
            <Text style={[styles.infoLabel, { color: colors.inkSecondary }]}>
              Maintenance Mode Preview
            </Text>
            <FhIcon name="chevron-right" size={16} color={colors.inkSubtle} />
          </Pressable>
          <Pressable
            onPress={() => router.push('/legal/terms')}
            style={styles.infoRow}
          >
            <Text style={[styles.infoLabel, { color: colors.inkSecondary }]}>
              Terms, Privacy & Policies
            </Text>
            <FhIcon name="chevron-right" size={16} color={colors.inkSubtle} />
          </Pressable>
        </View>

        {/* Danger Zone */}
        <View
          style={[
            styles.dangerCard,
            { backgroundColor: colors.dangerBg, borderColor: colors.dangerBorder, borderRadius: radii.lg },
          ]}
        >
          <View style={styles.flexOne}>
            <Text style={[styles.dangerTitle, { color: colors.danger }]}>Delete Account</Text>
            <Text style={[styles.dangerSub, { color: colors.inkSecondary }]}>
              Requests permanent removal of your profile and signs you out safely.
            </Text>
          </View>
          <FhButton
            label="Delete"
            variant="danger"
            size="sm"
            onPress={() => setDeleteOpen(true)}
          />
        </View>
      </ScrollView>

      {/* Delete Confirmation Sheet */}
      <Modal
        visible={deleteOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setDeleteOpen(false)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setDeleteOpen(false)} />
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderTopLeftRadius: radii.xl,
                borderTopRightRadius: radii.xl,
              },
            ]}
          >
            <View style={[styles.warnCircle, { backgroundColor: colors.dangerBg, borderRadius: radii.md }]}>
              <FhIcon name="warning" size={26} color={colors.danger} />
            </View>
            <Text style={[styles.modalTitle, { color: colors.ink }]}>
              Confirm Account Deletion?
            </Text>
            <Text style={[styles.modalSub, { color: colors.inkMuted }]}>
              This preview signs out your session and queues a deletion request with our privacy desk. Active orders should be delivered first.
            </Text>
            <View style={styles.modalActions}>
              <FhButton
                label="Keep My Account"
                variant="secondary"
                onPress={() => setDeleteOpen(false)}
                fullWidth
              />
              <FhButton
                label="Confirm & Delete"
                variant="danger"
                onPress={handleDeleteAccount}
                fullWidth
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flexOne: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 18,
    fontWeight: '800',
  },
  headerSub: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
  },
  scroll: {
    padding: 16,
    paddingBottom: 38,
    gap: 12,
  },
  sectionTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 15.5,
    fontWeight: '800',
    marginTop: 4,
  },
  card: {
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  field: {
    gap: 5,
  },
  label: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  input: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontFamily: nativeFonts.body,
    fontSize: 14,
  },
  segRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segBtn: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 2,
  },
  segCode: {
    fontFamily: nativeFonts.mono,
    fontSize: 13.5,
    fontWeight: '800',
  },
  segNative: {
    fontFamily: nativeFonts.body,
    fontSize: 11,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  switchMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  switchTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14,
    fontWeight: '700',
  },
  switchSub: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
  },
  divider: {
    height: 1,
  },
  listCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  infoLabel: {
    fontFamily: nativeFonts.body,
    fontSize: 14,
    fontWeight: '600',
  },
  infoValue: {
    fontFamily: nativeFonts.mono,
    fontSize: 13,
    fontWeight: '800',
  },
  dangerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 14,
    gap: 12,
    marginTop: 4,
  },
  dangerTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14.5,
    fontWeight: '800',
  },
  dangerSub: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 30,
    alignItems: 'center',
    gap: 10,
  },
  warnCircle: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 19,
    fontWeight: '800',
  },
  modalSub: {
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 6,
  },
  modalActions: {
    width: '100%',
    gap: 8,
  },
});
