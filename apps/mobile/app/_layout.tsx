import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFreshly } from '@/hooks';
import { SessionExpiredModal } from '@/components';

function RootNavigator() {
  const { state, store, colors, isDark } = useFreshly();

  return (
    <View style={[styles.root, { backgroundColor: colors.canvas }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} backgroundColor={colors.canvas} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.canvas },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" options={{ animation: 'fade' }} />
        <Stack.Screen name="(onboarding)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(auth)" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="product/[id]" />
        <Stack.Screen name="cart" options={{ presentation: 'card' }} />
        <Stack.Screen name="checkout" />
        <Stack.Screen name="addresses" />
        <Stack.Screen name="orders/[id]/track" />
        <Stack.Screen name="stores/index" />
        <Stack.Screen name="stores/[id]" />
        <Stack.Screen name="brands" />
        <Stack.Screen name="wallet" />
        <Stack.Screen name="rewards" />
        <Stack.Screen name="referral" />
        <Stack.Screen name="wishlist" />
        <Stack.Screen name="compare" />
        <Stack.Screen name="inbox" />
        <Stack.Screen name="support" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="legal/[slug]" />
        <Stack.Screen name="maintenance" options={{ animation: 'fade' }} />
      </Stack>

      {/* Global Session Expired preservation modal (works from any route) */}
      <SessionExpiredModal
        visible={state.uiStateOverride === 'session-expired'}
        onRestore={() => store.restoreSessionAndDraft()}
        onContinueGuest={() => {
          store.signInAsGuest();
          store.setUiStateOverride('default');
        }}
      />
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <RootNavigator />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
