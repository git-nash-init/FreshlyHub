import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_500Medium } from '@expo-google-fonts/figtree/500Medium';
import { Figtree_600SemiBold } from '@expo-google-fonts/figtree/600SemiBold';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';
import { configureStorage, hydrateStores } from '@freshlyhub/core';
import { ToastProvider, useTheme } from '@freshlyhub/ui-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { SPLASH_INK, SplashOverlay } from '@/components/SplashOverlay';
import '@/icons';
// Imported for its side effect too: the local store registers itself so hydrateStores() loads it.
import '@/store/local';

void SplashScreen.preventAutoHideAsync();
configureStorage(AsyncStorage);

export default function RootLayout() {
  const { colors } = useTheme();
  const [hydrated, setHydrated] = useState(false);
  const [fontsLoaded, fontError] = useFonts({ Figtree_400Regular, Figtree_500Medium, Figtree_600SemiBold, Figtree_700Bold });
  const ready = hydrated && (fontsLoaded || !!fontError);

  useEffect(() => {
    // Wait for every store, so the launch gate never routes on half-loaded state.
    hydrateStores()
      .catch(() => undefined)
      .finally(() => setHydrated(true));
  }, []);
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return <View style={{ flex: 1, backgroundColor: SPLASH_INK }} />;

  return (
    <ToastProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas }, animation: 'slide_from_right' }}>
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="offer" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom', gestureEnabled: false }} />
        <Stack.Screen name="delivery/index" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="delivery/completed" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="kyc/pending" options={{ animation: 'fade', gestureEnabled: false }} />
      </Stack>
      <SplashOverlay />
    </ToastProvider>
  );
}
