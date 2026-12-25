import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_500Medium } from '@expo-google-fonts/figtree/500Medium';
import { Figtree_600SemiBold } from '@expo-google-fonts/figtree/600SemiBold';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';
import { configureStorage, hydrateStores, useAppStore } from '@freshlyhub/core';
import { ToastProvider, useTheme } from '@freshlyhub/ui-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SessionGate } from '@/components/account/SessionGate';
import { ProductActionsProvider } from '@/components/ProductActions';
import { SplashOverlay } from '@/components/SplashOverlay';
import { useOrderSimulation } from '@/hooks/useOrderSimulation';
import '@/icons';

void SplashScreen.preventAutoHideAsync();
configureStorage(AsyncStorage);

export default function RootLayout() {
  const { colors } = useTheme();
  const hydrated = useAppStore((s) => s.hydrated);
  const [fontsLoaded, fontError] = useFonts({ Figtree_400Regular, Figtree_500Medium, Figtree_600SemiBold, Figtree_700Bold });
  const ready = hydrated && (fontsLoaded || !!fontError);

  useEffect(() => {
    void hydrateStores();
  }, []);
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);
  useOrderSimulation();

  if (!ready) return <View style={{ flex: 1, backgroundColor: '#0C8346' }} />;

  return (
    <ToastProvider>
      <ProductActionsProvider>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas }, animation: 'slide_from_right' }}>
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="search" options={{ animation: 'fade' }} />
          <Stack.Screen name="cart" options={{ animation: 'slide_from_bottom' }} />
        </Stack>
        <SessionGate />
      </ProductActionsProvider>
      <SplashOverlay />
    </ToastProvider>
  );
}
