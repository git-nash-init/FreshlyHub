import React from 'react';
import { Stack } from 'expo-router';
import { useFreshly } from '@/hooks';

export default function AuthLayout() {
  const { colors } = useFreshly();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.canvas },
        animation: 'slide_from_bottom',
      }}
    >
      <Stack.Screen name="login" />
    </Stack>
  );
}
