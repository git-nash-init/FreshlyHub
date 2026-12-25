import { initials } from '@freshlyhub/core';
import { Text, radius, useTheme } from '@freshlyhub/ui-native';
import { View, type DimensionValue } from 'react-native';

/** Stand-in for a brand logo: the brand's initials on a soft tile. */
export function BrandMark({ name, width = '100%', height = 88, size = 28 }: { name: string; width?: DimensionValue; height?: number; size?: number }) {
  const { colors } = useTheme();
  return (
    <View style={{ width, height, borderRadius: radius.md, backgroundColor: colors.surfaceSoft, borderWidth: 1, borderColor: colors.hairlineSoft, alignItems: 'center', justifyContent: 'center' }}>
      <Text variant="displayXl" color="body" style={{ fontSize: size, lineHeight: Math.round(size * 1.2), letterSpacing: 0.5 }}>
        {initials(name)}
      </Text>
    </View>
  );
}
