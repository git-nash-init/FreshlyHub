import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import type { IconName } from '@freshlyhub/icons';
import { useFreshly, useSafeHaptics, nativeFonts } from '../hooks/useFreshly';
import { FhIcon } from './FhIcon';

export type FhButtonVariant =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'ghost'
  | 'danger';

export type FhButtonSize = 'sm' | 'md' | 'lg';

export interface FhButtonProps {
  label: string;
  onPress: () => void;
  variant?: FhButtonVariant;
  size?: FhButtonSize;
  icon?: IconName;
  iconRight?: IconName;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  haptic?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

export const FhButton: React.FC<FhButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  loading = false,
  disabled = false,
  fullWidth = false,
  haptic = true,
  style,
  textStyle,
  accessibilityLabel,
}) => {
  const { colors, radii } = useFreshly();
  const { triggerLight } = useSafeHaptics();

  const isDisabled = disabled || loading;

  const palette = (() => {
    switch (variant) {
      case 'primary':
        return {
          bg: colors.forest,
          bgPressed: colors.forestActive,
          border: colors.forest,
          fg: colors.inkOnDark,
        };
      case 'secondary':
        return {
          bg: colors.surface,
          bgPressed: colors.surfaceSunken,
          border: colors.borderStrong,
          fg: colors.ink,
        };
      case 'accent':
        return {
          bg: colors.vermilion,
          bgPressed: colors.vermilionHover,
          border: colors.vermilion,
          fg: colors.inkOnAccent,
        };
      case 'danger':
        return {
          bg: colors.danger,
          bgPressed: colors.danger,
          border: colors.danger,
          fg: colors.inkOnAccent,
        };
      case 'ghost':
      default:
        return {
          bg: 'transparent',
          bgPressed: colors.forestSoft,
          border: 'transparent',
          fg: colors.forest,
        };
    }
  })();

  const dims = (() => {
    switch (size) {
      case 'sm':
        return { minHeight: 38, paddingHorizontal: 12, fontSize: 13, iconSize: 16 };
      case 'lg':
        return { minHeight: 54, paddingHorizontal: 22, fontSize: 16, iconSize: 20 };
      case 'md':
      default:
        return { minHeight: 48, paddingHorizontal: 18, fontSize: 14.5, iconSize: 18 };
    }
  })();

  const handlePress = () => {
    if (isDisabled) return;
    if (haptic) triggerLight();
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: dims.minHeight,
          paddingHorizontal: dims.paddingHorizontal,
          borderRadius: radii.md,
          backgroundColor: pressed ? palette.bgPressed : palette.bg,
          borderColor: palette.border,
          borderWidth: variant === 'secondary' ? 1 : 0,
          opacity: isDisabled ? 0.56 : 1,
          alignSelf: fullWidth ? 'stretch' : 'auto',
        },
        style,
      ]}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="small" color={palette.fg} />
        ) : (
          icon && <FhIcon name={icon} size={dims.iconSize} color={palette.fg} />
        )}
        <Text
          numberOfLines={1}
          style={[
            styles.label,
            { color: palette.fg, fontSize: dims.fontSize },
            textStyle,
          ]}
        >
          {label}
        </Text>
        {!loading && iconRight && (
          <FhIcon name={iconRight} size={dims.iconSize} color={palette.fg} />
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: {
    fontFamily: nativeFonts.displayBold,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
});
