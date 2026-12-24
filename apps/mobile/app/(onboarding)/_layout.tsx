import React from 'react';
import { Stack } from 'expo-router';
import { useFreshly } from '@/hooks';

export default function OnboardingLayout() {
  const { colors } = useFreshly();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.canvas },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="welcome" />
      <Stack.Screen name="location" />
      <Stack.Screen name="preferences" />
    </Stack>
  );
}
