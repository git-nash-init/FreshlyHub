import { LANGUAGES, useAppStore, useRiderStore, useT } from '@freshlyhub/core';
import { Logo, Row, Screen, Tap, Text, radius, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { BigButton, Notice } from '@/components/ui';

export default function LanguageScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const t = useT();
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  // Signed-in partners reach this from Account; everyone else is on first run.
  const fromAccount = useRiderStore((s) => !!s.rider && s.kycStatus === 'approved');

  return (
    <Screen
      bare={!fromAccount}
      title={fromAccount ? t('language.title') : undefined}
      padded
      footer={<BigButton title={fromAccount ? t('common.done') : t('common.continue')} onPress={() => (fromAccount ? router.back() : router.push('/welcome'))} />}
    >
      {fromAccount ? null : (
        <View style={{ paddingTop: spacing.xl, gap: spacing.sm }}>
          <Logo size={28} suffix="Partner" />
          <Text variant="displayXl" accessibilityRole="header" style={{ marginTop: spacing.lg }}>
            {t('language.title')}
          </Text>
          <Text variant="bodyMd" color="body">
            {t('language.body')}
          </Text>
        </View>
      )}
      <View style={{ gap: spacing.md, marginTop: spacing.lg }} accessibilityRole="radiogroup">
        {LANGUAGES.map((l) => {
          const selected = l.code === language;
          return (
            <Tap
              key={l.code}
              feedback="scale"
              haptics="select"
              hitSlop={0}
              onPress={() => setLanguage(l.code)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              label={`${l.nativeName}, ${l.name}`}
              style={{
                minHeight: 72, borderRadius: radius.md, borderWidth: selected ? 2 : 1, borderColor: selected ? colors.ink : colors.borderStrong,
                paddingHorizontal: selected ? spacing.base - 1 : spacing.base, backgroundColor: colors.surfaceCard, justifyContent: 'center',
              }}
            >
              <Row gap="md">
                <View style={{ flex: 1 }}>
                  <Text variant="displaySm">{l.nativeName}</Text>
                  <Text variant="bodySm" color="body">
                    {l.name}
                  </Text>
                </View>
                {selected ? <Text variant="titleSm">Selected</Text> : null}
              </Row>
            </Tap>
          );
        })}
      </View>
      {language === 'en' ? null : (
        <View style={{ marginTop: spacing.base }}>
          <Notice tone="info" text="Hindi and Bengali cover sign-in and the main labels for now. Other screens stay in English until the translation is complete." />
        </View>
      )}
    </Screen>
  );
}
