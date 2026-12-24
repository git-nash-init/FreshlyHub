import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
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
import {
  validateEmail,
  validateOtp,
  validatePasswordStrength,
  validatePhone,
} from '@freshlyhub/shared';
import {
  FhButton,
  FhIcon,
  FhLogo,
  InlineFieldError,
} from '@/components';
import { useFreshly, useSafeHaptics, nativeFonts } from '@/hooks';

type AuthTab = 'phone' | 'email';

export default function LoginScreen() {
  const router = useRouter();
  const { state, store, colors, radii, t } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();

  const [tab, setTab] = useState<AuthTab>('phone');
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [resendSecs, setResendSecs] = useState(0);

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);

  const [showReferral, setShowReferral] = useState(false);
  const [referralCode, setReferralCode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const otpRefs = useRef<Array<TextInput | null>>([]);

  useEffect(() => {
    if (resendSecs <= 0) return;
    const id = setTimeout(() => setResendSecs((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [resendSecs]);

  const strength = validatePasswordStrength(password);

  const handleSendOtp = () => {
    const res = validatePhone(phone);
    if (!res.valid) {
      setPhoneError(res.error ?? 'Enter a valid mobile number.');
      return;
    }
    setPhoneError(null);
    setOtpSent(true);
    setResendSecs(30);
    triggerLight();
    setTimeout(() => otpRefs.current[0]?.focus(), 120);
  };

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    if (otpError) setOtpError(null);
    if (clean && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleVerifyOtp = () => {
    const code = otpDigits.join('');
    const check = validateOtp(code, 6);
    if (!check.valid) {
      setOtpError(check.error ?? 'Enter all 6 OTP digits.');
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      store.signInWithPhone(`+91${phone}`);
      setSubmitting(false);
      triggerSuccess();
      router.replace('/(tabs)');
    }, 350);
  };

  const handleEmailSignIn = () => {
    const eCheck = validateEmail(email);
    const pCheck = validatePasswordStrength(password);
    setEmailError(eCheck.valid ? null : eCheck.error ?? 'Enter valid email.');
    setPassError(pCheck.valid ? null : pCheck.error ?? 'Password is too weak.');
    if (!eCheck.valid || !pCheck.valid) return;

    setSubmitting(true);
    setTimeout(() => {
      store.signInWithPhone('9864012345', email.split('@')[0]);
      setSubmitting(false);
      triggerSuccess();
      router.replace('/(tabs)');
    }, 350);
  };

  const handleSocial = (provider: string) => {
    triggerLight();
    store.signInWithPhone('9864012345', `${provider} Member`);
    router.replace('/(tabs)');
  };

  const handleGuest = () => {
    triggerLight();
    store.signInAsGuest();
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.canvas }]}>
      <KeyboardAvoidingView
        style={styles.flexOne}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topBar}>
          <FhLogo variant="horizontal" size={32} theme={state.theme} />
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            hitSlop={10}
            style={[styles.closeBtn, { backgroundColor: colors.surfaceSunken, borderRadius: radii.pill }]}
          >
            <FhIcon name="close" size={18} color={colors.inkSecondary} />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.title, { color: colors.ink }]}>
            Sign in to FreshlyHub
          </Text>
          <Text style={[styles.subtitle, { color: colors.inkMuted }]}>
            Unlock Wallet credits, instant refunds, and saved Guwahati addresses. Sessions stay server-protected with HttpOnly cookies.
          </Text>

          {/* Segmented Auth Tabs */}
          <View
            style={[
              styles.tabs,
              { backgroundColor: colors.surfaceSunken, borderRadius: radii.md },
            ]}
          >
            <Pressable
              onPress={() => {
                triggerLight();
                setTab('phone');
              }}
              style={[
                styles.tabBtn,
                tab === 'phone' && {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: 1,
                },
                { borderRadius: radii.sm },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: tab === 'phone' ? colors.forest : colors.inkMuted },
                ]}
              >
                Phone OTP
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                triggerLight();
                setTab('email');
              }}
              style={[
                styles.tabBtn,
                tab === 'email' && {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: 1,
                },
                { borderRadius: radii.sm },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: tab === 'email' ? colors.forest : colors.inkMuted },
                ]}
              >
                Email & Password
              </Text>
            </Pressable>
          </View>

          {tab === 'phone' ? (
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
              ]}
            >
              <Text style={[styles.label, { color: colors.inkSecondary }]}>
                {t.auth.phoneLabel}
              </Text>
              <View style={styles.phoneRow}>
                <View
                  style={[
                    styles.codeBox,
                    {
                      backgroundColor: colors.surfaceRaised,
                      borderColor: colors.borderStrong,
                      borderRadius: radii.sm,
                    },
                  ]}
                >
                  <Text style={[styles.codeText, { color: colors.ink }]}>IN +91</Text>
                </View>
                <TextInput
                  value={phone}
                  onChangeText={(txt) => {
                    const clean = txt.replace(/\D/g, '').slice(0, 10);
                    setPhone(clean);
                    if (phoneError) setPhoneError(null);
                  }}
                  keyboardType="phone-pad"
                  maxLength={10}
                  placeholder="98640 12345"
                  placeholderTextColor={colors.inkSubtle}
                  style={[
                    styles.input,
                    styles.flexOne,
                    {
                      backgroundColor: colors.surfaceRaised,
                      borderColor: phoneError ? colors.danger : colors.borderStrong,
                      color: colors.ink,
                      borderRadius: radii.sm,
                      fontFamily: nativeFonts.mono,
                    },
                  ]}
                />
              </View>
              <InlineFieldError message={phoneError} />

              {!otpSent ? (
                <FhButton
                  label={t.auth.sendOtp}
                  onPress={handleSendOtp}
                  variant="primary"
                  size="lg"
                  fullWidth
                  style={{ marginTop: 12 }}
                />
              ) : (
                <View style={styles.otpWrap}>
                  <View style={styles.otpHeader}>
                    <Text style={[styles.label, { color: colors.inkSecondary }]}>
                      {t.auth.otpLabel} (6 digits)
                    </Text>
                    <Pressable
                      disabled={resendSecs > 0}
                      onPress={() => {
                        setResendSecs(30);
                        triggerLight();
                      }}
                    >
                      <Text
                        style={[
                          styles.resendText,
                          { color: resendSecs > 0 ? colors.inkSubtle : colors.vermilion },
                        ]}
                      >
                        {resendSecs > 0 ? `Resend in ${resendSecs}s` : t.auth.resendOtp}
                      </Text>
                    </Pressable>
                  </View>

                  <View style={styles.otpBoxes}>
                    {otpDigits.map((digit, idx) => (
                      <TextInput
                        key={idx}
                        ref={(el) => {
                          otpRefs.current[idx] = el;
                        }}
                        value={digit}
                        onChangeText={(v) => handleOtpChange(idx, v)}
                        keyboardType="number-pad"
                        maxLength={1}
                        style={[
                          styles.otpBox,
                          {
                            backgroundColor: colors.surfaceRaised,
                            borderColor: otpError
                              ? colors.danger
                              : digit
                              ? colors.forest
                              : colors.borderStrong,
                            color: colors.ink,
                            borderRadius: radii.sm,
                          },
                        ]}
                      />
                    ))}
                  </View>
                  <InlineFieldError message={otpError} />
                  <Text style={[styles.demoHint, { color: colors.inkSubtle }]}>
                    Demo tip: enter any 6 digits (example: 482910) to sign in.
                  </Text>
                  <FhButton
                    label={t.auth.verifyOtp}
                    onPress={handleVerifyOtp}
                    loading={submitting}
                    variant="primary"
                    size="lg"
                    fullWidth
                  />
                </View>
              )}
            </View>
          ) : (
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
              ]}
            >
              <Text style={[styles.label, { color: colors.inkSecondary }]}>Email Address</Text>
              <TextInput
                value={email}
                onChangeText={(v) => {
                  setEmail(v);
                  if (emailError) setEmailError(null);
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="name@example.com"
                placeholderTextColor={colors.inkSubtle}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surfaceRaised,
                    borderColor: emailError ? colors.danger : colors.borderStrong,
                    color: colors.ink,
                    borderRadius: radii.sm,
                  },
                ]}
              />
              <InlineFieldError message={emailError} />

              <Text style={[styles.label, { color: colors.inkSecondary, marginTop: 10 }]}>
                {t.auth.passwordLabel}
              </Text>
              <View style={styles.passRow}>
                <TextInput
                  value={password}
                  onChangeText={(v) => {
                    setPassword(v);
                    if (passError) setPassError(null);
                  }}
                  secureTextEntry={!showPass}
                  placeholder="Min 8 chars, upper, lower & number"
                  placeholderTextColor={colors.inkSubtle}
                  style={[
                    styles.input,
                    styles.flexOne,
                    {
                      backgroundColor: colors.surfaceRaised,
                      borderColor: passError ? colors.danger : colors.borderStrong,
                      color: colors.ink,
                      borderRadius: radii.sm,
                    },
                  ]}
                />
                <Pressable
                  onPress={() => setShowPass((p) => !p)}
                  hitSlop={8}
                  style={styles.eyeBtn}
                >
                  <FhIcon
                    name={showPass ? 'eye-off' : 'eye'}
                    size={18}
                    color={colors.inkMuted}
                  />
                </Pressable>
              </View>
              {password.length > 0 && (
                <View style={styles.strengthWrap}>
                  <View style={styles.strengthBars}>
                    {[1, 2, 3, 4].map((step) => (
                      <View
                        key={step}
                        style={[
                          styles.strengthBar,
                          {
                            backgroundColor:
                              strength.score >= step
                                ? strength.score >= 3
                                  ? colors.success
                                  : colors.warning
                                : colors.surfaceSunken,
                            borderRadius: radii.pill,
                          },
                        ]}
                      />
                    ))}
                  </View>
                  <Text
                    style={[
                      styles.strengthLabel,
                      {
                        color: strength.score >= 3 ? colors.success : colors.warning,
                      },
                    ]}
                  >
                    {strength.label}
                  </Text>
                </View>
              )}
              <InlineFieldError message={passError} />

              <FhButton
                label={t.auth.signIn}
                onPress={handleEmailSignIn}
                loading={submitting}
                variant="primary"
                size="lg"
                fullWidth
                style={{ marginTop: 12 }}
              />
            </View>
          )}

          {/* Referral Toggle */}
          <Pressable
            onPress={() => setShowReferral((r) => !r)}
            style={styles.refToggle}
          >
            <FhIcon name="gift-refer" size={16} color={colors.vermilion} />
            <Text style={[styles.refToggleText, { color: colors.forest }]}>
              {showReferral ? 'Hide referral code' : 'Have a friend referral code?'}
            </Text>
          </Pressable>
          {showReferral && (
            <TextInput
              value={referralCode}
              onChangeText={(v) => setReferralCode(v.toUpperCase().slice(0, 16))}
              autoCapitalize="characters"
              placeholder="Example: FRESH75"
              placeholderTextColor={colors.inkSubtle}
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.borderStrong,
                  color: colors.ink,
                  borderRadius: radii.sm,
                  fontFamily: nativeFonts.mono,
                },
              ]}
            />
          )}

          {/* Social Sign-in */}
          <View style={styles.dividerRow}>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
            <Text style={[styles.dividerText, { color: colors.inkSubtle }]}>OR CONTINUE WITH</Text>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          </View>

          <View style={styles.socialRow}>
            {(['Google', 'Apple', 'Facebook'] as const).map((prov) => (
              <Pressable
                key={prov}
                onPress={() => handleSocial(prov)}
                style={[
                  styles.socialBtn,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.borderStrong,
                    borderRadius: radii.md,
                  },
                ]}
              >
                <Text style={[styles.socialText, { color: colors.ink }]}>{prov}</Text>
              </Pressable>
            ))}
          </View>

          {/* Guest Escape Hatch */}
          <FhButton
            label={t.auth.guestContinue}
            onPress={handleGuest}
            variant="ghost"
            size="md"
            iconRight="arrow-right"
            fullWidth
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flexOne: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
  },
  closeBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 14,
  },
  title: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginTop: 6,
  },
  subtitle: {
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
    lineHeight: 20,
  },
  tabs: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  tabText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13.5,
    fontWeight: '700',
  },
  card: {
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  label: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12.5,
    fontWeight: '700',
    marginBottom: 4,
  },
  phoneRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  codeBox: {
    height: 48,
    paddingHorizontal: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeText: {
    fontFamily: nativeFonts.mono,
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    height: 48,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontFamily: nativeFonts.body,
    fontSize: 14.5,
  },
  otpWrap: {
    marginTop: 14,
    gap: 8,
  },
  otpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resendText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11.5,
    fontWeight: '700',
  },
  otpBoxes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  otpBox: {
    flex: 1,
    height: 50,
    borderWidth: 1.5,
    textAlign: 'center',
    fontFamily: nativeFonts.mono,
    fontSize: 18,
    fontWeight: '800',
  },
  demoHint: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
  },
  passRow: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  eyeBtn: {
    position: 'absolute',
    right: 12,
    padding: 4,
  },
  strengthWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  strengthBars: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  strengthBar: {
    flex: 1,
    height: 4,
  },
  strengthLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  refToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'flex-start',
  },
  refToggleText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
    fontWeight: '700',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 10,
  },
  socialBtn: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
    fontWeight: '700',
  },
});
