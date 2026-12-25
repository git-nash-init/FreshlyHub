import { useRiderStore, useT, type TranslationKey } from '@freshlyhub/core';
import { Icon, Tap, Text, layout, useTheme, type IconName } from '@freshlyhub/ui-native';
import { Redirect, Tabs } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TABS: Record<string, { icon: IconName; label: string; key?: TranslationKey }> = {
  index: { icon: 'House', label: 'Home', key: 'tabs.home' },
  earnings: { icon: 'Wallet', label: 'Earnings' },
  orders: { icon: 'Receipt', label: 'Orders', key: 'tabs.orders' },
  account: { icon: 'User', label: 'Account', key: 'tabs.account' },
};

type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

/** Four destinations. The current one is marked by a bar, a filled icon and ink text, never by colour alone. */
function TabBar({ state, navigateToTab }: TabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const t = useT();
  const hasActiveJob = useRiderStore((s) => !!s.activeJob);
  return (
    <View style={{ flexDirection: 'row', height: layout.tabBarHeight + insets.bottom, paddingBottom: insets.bottom, backgroundColor: colors.canvas, borderTopWidth: 1, borderTopColor: colors.hairline }} accessibilityRole="tablist">
      {state.routes.map((route, i) => {
        const tab = TABS[route.name];
        if (!tab) return null;
        const focused = state.index === i;
        const label = tab.key ? t(tab.key) : tab.label;
        const live = route.name === 'index' && hasActiveJob;
        return (
          <Tap
            key={route.key}
            feedback="none"
            haptics="select"
            hitSlop={0}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            label={live ? `${label}, delivery in progress` : label}
            onPress={() => navigateToTab(route.key)}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 }}
          >
            <View style={{ position: 'absolute', top: -1, width: 40, height: 3, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, backgroundColor: focused ? colors.ink : 'transparent' }} />
            <View>
              <Icon name={tab.icon} size={26} color={focused ? colors.ink : colors.body} weight={focused ? 'fill' : 'regular'} />
              {live ? <View style={{ position: 'absolute', top: -1, right: -4, width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary, borderWidth: 1.5, borderColor: colors.canvas }} /> : null}
            </View>
            <Text variant="tabLabel" color={focused ? 'ink' : 'body'} style={{ fontSize: 12, lineHeight: 14 }}>
              {label}
            </Text>
          </Tap>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  const { colors } = useTheme();
  const allowed = useRiderStore((s) => !!s.rider && s.kycStatus === 'approved');
  // Signed out or not approved yet: the launch gate decides where to go.
  if (!allowed) return <Redirect href="/" />;
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.canvas } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="earnings" />
      <Tabs.Screen name="orders" />
      <Tabs.Screen name="account" />
    </Tabs>
  );
}
