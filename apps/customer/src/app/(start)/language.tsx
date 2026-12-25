import { LANGUAGES, useAppStore, useT } from '@freshlyhub/core';
import { Button, Card, LogoMark, Radio, Row, Screen, Tap, Text, spacing } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

export default function LanguageScreen() {
  const router = useRouter();
  const t = useT();
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const onboarded = useAppStore((s) => s.onboarded);
  return (
    <Screen
      bare={!onboarded}
      title={onboarded ? t('language.title') : undefined}
      padded
      footer={<Button title={onboarded ? t('common.done') : t('common.continue')} onPress={() => (onboarded ? router.back() : router.push('/welcome'))} />}
    >
      {onboarded ? null : (
        <View style={{ paddingTop: spacing.xxl, gap: spacing.sm }}>
          <LogoMark size={56} />
          <Text variant="displayXl" accessibilityRole="header" style={{ marginTop: spacing.base }}>
            {t('language.title')}
          </Text>
          <Text variant="bodyMd" color="muted">
            {t('language.body')}
          </Text>
        </View>
      )}
      <View style={{ gap: spacing.md, marginTop: spacing.lg }} accessibilityRole="radiogroup">
        {LANGUAGES.map((l) => {
          const selected = l.code === language;
          return (
            <Tap key={l.code} feedback="scale" haptics="select" onPress={() => setLanguage(l.code)} accessibilityRole="radio" accessibilityState={{ selected }} label={`${l.nativeName}, ${l.name}`}>
              <Card selected={selected}>
                <Row gap="md">
                  <View style={{ flex: 1 }}>
                    <Text variant="displaySm">{l.nativeName}</Text>
                    <Text variant="bodySm" color="muted">
                      {l.name}
                    </Text>
                  </View>
                  <Radio selected={selected} />
                </Row>
              </Card>
            </Tap>
          );
        })}
      </View>
    </Screen>
  );
}
