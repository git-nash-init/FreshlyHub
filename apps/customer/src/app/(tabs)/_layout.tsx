import { useActiveOrder, useT, type TranslationKey } from '@freshlyhub/core';
import { Icon, Tap, Text, layout, useTheme, type IconName } from '@freshlyhub/ui-native';
import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CartBar } from '@/components/CartBar';

const TABS: Record<string, { icon: IconName; label: TranslationKey }> = {
  index: { icon: 'House', label: 'tabs.home' },
  categories: { icon: 'SquaresFour', label: 'tabs.categories' },
  orders: { icon: 'Receipt', label: 'tabs.orders' },
  account: { icon: 'User', label: 'tabs.account' },
};

type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

/** Four destinations, with the floating cart bar docked on top so it never covers content. */
function TabBar({ state, navigateToTab }: TabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const t = useT();
  const hasActiveOrder = !!useActiveOrder();
  return (
    <View style={{ backgroundColor: colors.canvas }}>
      <CartBar docked />
      <View style={{ flexDirection: 'row', height: layout.tabBarHeight + insets.bottom, paddingBottom: insets.bottom, borderTopWidth: 1, borderTopColor: colors.hairlineSoft }} accessibilityRole="tablist">
        {state.routes.map((route, i) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const focused = state.index === i;
          return (
            <Tap
              key={route.key}
              feedback="none"
              haptics="select"
              hitSlop={0}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              label={t(tab.label)}
              onPress={() => navigateToTab(route.key)}
              style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 }}
            >
              <View>
                <Icon name={tab.icon} size={24} color={focused ? colors.ink : colors.muted} weight={focused ? 'fill' : 'regular'} />
                {route.name === 'orders' && hasActiveOrder ? <View style={{ position: 'absolute', top: -1, right: -3, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.primary, borderWidth: 1.5, borderColor: colors.canvas }} /> : null}
              </View>
              <Text variant="tabLabel" color={focused ? 'ink' : 'muted'}>
                {t(tab.label)}
              </Text>
            </Tap>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.canvas } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="categories" />
      <Tabs.Screen name="orders" />
      <Tabs.Screen name="account" />
    </Tabs>
  );
}
