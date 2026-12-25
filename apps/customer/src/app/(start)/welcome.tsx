import { formatPrice, useT, type TranslationKey } from '@freshlyhub/core';
import { Avatar, Badge, Button, Icon, Photo, ProgressBar, Row, Tap, Text, radius, shadow, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Each slide pairs a photo with a small piece of the real interface, so the promise is shown rather than described. */
const SLIDES: { image: string; categoryId: string; title: TranslationKey; body: TranslationKey; prop: () => ReactNode }[] = [
  { image: 'banner-vegetables', categoryId: 'fruits-vegetables', title: 'onboarding.1.title', body: 'onboarding.1.body', prop: () => <EtaProp /> },
  { image: 'banner-fish', categoryId: 'fish-seafood', title: 'onboarding.2.title', body: 'onboarding.2.body', prop: () => <TrackingProp /> },
  { image: 'banner-tea', categoryId: 'tea-coffee', title: 'onboarding.3.title', body: 'onboarding.3.body', prop: () => <PriceProp /> },
];

function PropCard({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return <View style={[{ backgroundColor: colors.canvas, borderRadius: radius.lg, padding: spacing.base, minWidth: 220 }, shadow]}>{children}</View>;
}

function EtaProp() {
  const { colors } = useTheme();
  return (
    <PropCard>
      <Row gap="md">
        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="Lightning" size={22} color={colors.primary} weight="fill" />
        </View>
        <View>
          <Text variant="displayXl" style={{ fontVariant: ['tabular-nums'] }}>
            12 min
          </Text>
          <Text variant="captionSm" color="muted">
            to Zoo Road, Guwahati
          </Text>
        </View>
      </Row>
    </PropCard>
  );
}

function TrackingProp() {
  return (
    <PropCard>
      <Row gap="md" style={{ marginBottom: spacing.md }}>
        <Avatar name="Dipankar Kalita" color="#1C5A8E" size={40} />
        <View>
          <Text variant="titleSm">Dipankar is 3 minutes away</Text>
          <Text variant="captionSm" color="muted">
            Scooter AS 01 FQ 4821
          </Text>
        </View>
      </Row>
      <ProgressBar value={0.78} />
    </PropCard>
  );
}

function PriceProp() {
  return (
    <PropCard>
      <Text variant="captionSm" color="muted">
        Tomato, 500 g
      </Text>
      <Row gap="sm" style={{ marginTop: 2, marginBottom: spacing.sm }}>
        <Text variant="priceLg">{formatPrice(24)}</Text>
        <Text variant="bodySm" color="muted" strike>
          {formatPrice(30)}
        </Text>
        <Badge label="20% off" tone="deal" />
      </Row>
      <Badge label="Refund within 60 minutes" tone="success" icon="ShieldCheck" />
    </PropCard>
  );
}

export default function WelcomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const t = useT();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const [index, setIndex] = useState(0);
  const last = index === SLIDES.length - 1;
  const photoHeight = Math.min(height * 0.5, 460);
  const finish = () => router.push('/login');

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <StatusBar style="light" />
      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        onScroll={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / width);
          if (i !== index) setIndex(i);
        }}
        scrollEventThrottle={64}
        style={{ flex: 1 }}
      >
        {SLIDES.map((slide, i) => (
          <View key={slide.image} style={{ width }} accessibilityLabel={`${i + 1} of ${SLIDES.length}`}>
            <Photo imageKey={slide.image} categoryId={slide.categoryId} height={photoHeight} width={width} radius={0} style={{ borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl }} />
            <View style={{ marginTop: -44, paddingHorizontal: spacing.lg, alignItems: 'flex-start' }}>{slide.prop()}</View>
            <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: spacing.sm }}>
              <Text variant="displayXl" accessibilityRole="header">
                {t(slide.title)}
              </Text>
              <Text variant="bodyMd" color="muted">
                {t(slide.body)}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={{ position: 'absolute', top: insets.top + spacing.sm, right: spacing.base }}>
        <Tap onPress={finish} label={t('common.skip')} style={{ paddingHorizontal: spacing.base, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center' }}>
          <Text variant="titleSm" style={{ color: '#FFFFFF' }}>
            {t('common.skip')}
          </Text>
        </Tap>
      </View>

      <View style={{ paddingHorizontal: spacing.lg, paddingBottom: Math.max(insets.bottom, spacing.base) + spacing.sm, paddingTop: spacing.base, gap: spacing.lg }}>
        <Row gap="xs" accessibilityLabel={`Step ${index + 1} of ${SLIDES.length}`}>
          {SLIDES.map((s, i) => (
            <View key={s.image} style={{ height: 4, width: i === index ? 28 : 10, borderRadius: 2, backgroundColor: i === index ? colors.ink : colors.hairline }} />
          ))}
        </Row>
        <Button
          title={last ? t('onboarding.start') : t('common.next')}
          onPress={() => (last ? finish() : pager.current?.scrollTo({ x: width * (index + 1), animated: true }))}
        />
      </View>
    </View>
  );
}
