import { useTheme } from '@freshlyhub/ui-native';
import { Stack } from 'expo-router';

export default function StartLayout() {
  const { colors } = useTheme();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas }, animation: 'slide_from_right' }} />;
}
