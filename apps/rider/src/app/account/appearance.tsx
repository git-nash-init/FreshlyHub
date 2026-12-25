import { useAppStore, type ThemePreference } from '@freshlyhub/core';
import { Screen, spacing, type IconName } from '@freshlyhub/ui-native';
import { View } from 'react-native';
import { ChoiceCard, Notice } from '@/components/ui';

const OPTIONS: { key: ThemePreference; title: string; detail: string; icon: IconName }[] = [
  { key: 'system', title: 'Same as phone', detail: 'Follows the light or dark setting of your phone', icon: 'CircleHalf' },
  { key: 'light', title: 'Light', detail: 'Easiest to read in bright sunlight', icon: 'Sun' },
  { key: 'dark', title: 'Dark', detail: 'Easier on the eyes at night', icon: 'Moon' },
];

export default function AppearanceScreen() {
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  return (
    <Screen title="Appearance" padded>
      <View accessibilityRole="radiogroup" style={{ gap: spacing.sm, paddingTop: spacing.sm }}>
        {OPTIONS.map((o) => (
          <ChoiceCard key={o.key} title={o.title} detail={o.detail} icon={o.icon} selected={theme === o.key} onPress={() => setTheme(o.key)} />
        ))}
      </View>
      <View style={{ marginTop: spacing.base }}>
        <Notice tone="info" text="The change applies straight away. Turn up your screen brightness when riding in the sun." />
      </View>
    </Screen>
  );
}
