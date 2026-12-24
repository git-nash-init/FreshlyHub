import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CartCapsule, FhIcon, UiStateDrawer } from '@/components';
import { useFreshly, nativeFonts } from '@/hooks';

export default function TabsLayout() {
  const { colors, bill, t } = useFreshly();
  const insets = useSafeAreaInsets();

  const tabBarHeight = 62 + Math.max(insets.bottom, Platform.OS === 'ios' ? 12 : 6);

  return (
    <View style={[styles.container, { backgroundColor: colors.canvas }]}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.forest,
          tabBarInactiveTintColor: colors.inkMuted,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            borderTopWidth: 1,
            height: tabBarHeight,
            paddingTop: 6,
            paddingBottom: Math.max(insets.bottom, Platform.OS === 'ios' ? 12 : 8),
          },
          tabBarLabelStyle: {
            fontFamily: nativeFonts.displayBold,
            fontSize: 11,
            fontWeight: '700',
            marginTop: 2,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: t.nav.home,
            tabBarIcon: ({ color, focused }) => (
              <FhIcon
                name="home"
                size={21}
                color={color}
                strokeWidth={focused ? 2.15 : 1.75}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="categories"
          options={{
            title: t.nav.categories,
            tabBarIcon: ({ color, focused }) => (
              <FhIcon
                name="categories"
                size={21}
                color={color}
                strokeWidth={focused ? 2.15 : 1.75}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="search"
          options={{
            title: t.nav.search,
            tabBarIcon: ({ color, focused }) => (
              <FhIcon
                name="search"
                size={21}
                color={color}
                strokeWidth={focused ? 2.15 : 1.75}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="orders"
          options={{
            title: t.nav.orders,
            tabBarIcon: ({ color, focused }) => (
              <FhIcon
                name="box"
                size={21}
                color={color}
                strokeWidth={focused ? 2.15 : 1.75}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="account"
          options={{
            title: 'Account',
            tabBarIcon: ({ color, focused }) => (
              <FhIcon
                name="user"
                size={21}
                color={color}
                strokeWidth={focused ? 2.15 : 1.75}
              />
            ),
          }}
        />
      </Tabs>

      {/* Floating Cart Capsule hovering cleanly above the tab bar */}
      <CartCapsule bottomOffset={tabBarHeight + 10} />

      {/* Subtle floating QA State Inspector pill (steps up above capsule when cart non-empty) */}
      <UiStateDrawer bottomOffset={tabBarHeight + (bill.itemCount > 0 ? 80 : 12)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
