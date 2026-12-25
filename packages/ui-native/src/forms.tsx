import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Switch as RNSwitch, TextInput, View, type TextInputProps } from 'react-native';
import { Icon, type IconName } from './icons';
import { Row, Tap, Text, haptic } from './primitives';
import { layout, radius, spacing, type, useTheme } from './theme';

export interface InputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  /** Error message shown under the field. Also marks the field invalid. */
  error?: string;
  hint?: string;
  icon?: IconName;
  /** Fixed text before the value, e.g. "+91". */
  prefix?: string;
  trailing?: ReactNode;
}

/** Text field with a floating label, 2px ink focus ring and inline error. */
export function Input({ label, error, hint, icon, prefix, trailing, value, onFocus, onBlur, multiline, ...rest }: InputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const raised = focused || !!value || !!prefix;
  const border = error ? colors.error : focused ? colors.ink : colors.borderStrong;
  return (
    <View>
      <View
        style={{
          minHeight: layout.inputHeight, borderRadius: radius.sm, borderWidth: focused || error ? 2 : 1, borderColor: border,
          backgroundColor: colors.canvas, flexDirection: 'row', alignItems: multiline ? 'flex-start' : 'center',
          paddingHorizontal: focused || error ? spacing.base - 1 : spacing.base, gap: spacing.sm,
        }}
      >
        {icon ? <Icon name={icon} size={20} color={colors.muted} /> : null}
        <View style={{ flex: 1, justifyContent: 'center', minHeight: layout.inputHeight - 4 }}>
          <Text
            variant={raised ? 'captionSm' : 'bodyMd'}
            color={error ? 'error' : 'muted'}
            style={{ position: 'absolute', left: 0, top: raised ? 7 : multiline ? 16 : undefined }}
            pointerEvents="none"
          >
            {label}
          </Text>
          <Row style={{ paddingTop: raised ? 16 : 0 }}>
            {prefix ? <Text variant="bodyMd" style={{ marginRight: 6 }}>{prefix}</Text> : null}
            <TextInput
              accessibilityLabel={label}
              value={value}
              multiline={multiline}
              placeholderTextColor={colors.mutedSoft}
              selectionColor={colors.primary}
              onFocus={(e) => {
                setFocused(true);
                onFocus?.(e);
              }}
              onBlur={(e) => {
                setFocused(false);
                onBlur?.(e);
              }}
              style={[
                type('bodyMd'),
                { flex: 1, color: colors.ink, padding: 0, minHeight: multiline ? 72 : 24, textAlignVertical: multiline ? 'top' : 'center', lineHeight: undefined },
                // @ts-expect-error web-only: remove the browser's own focus outline, the field draws its own
                { outlineStyle: 'none' },
              ]}
              {...rest}
              placeholder={raised ? rest.placeholder : undefined}
            />
          </Row>
        </View>
        {trailing}
      </View>
      {error ? (
        <Row gap="xs" style={{ marginTop: 6 }}>
          <Icon name="WarningCircle" size={14} color={colors.error} weight="fill" />
          <Text variant="captionSm" color="error" accessibilityLiveRegion="polite" style={{ flex: 1 }}>
            {error}
          </Text>
        </Row>
      ) : hint ? (
        <Text variant="captionSm" color="muted" style={{ marginTop: 6 }}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

export interface OtpInputProps {
  value: string;
  onChange: (code: string) => void;
  length?: number;
  error?: boolean;
  autoFocus?: boolean;
  /** Called once all digits are entered. */
  onComplete?: (code: string) => void;
}

/** One hidden field drives the boxes, so paste and SMS autofill both work. */
export function OtpInput({ value, onChange, length = 4, error, autoFocus = true, onComplete }: OtpInputProps) {
  const { colors } = useTheme();
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  return (
    <Tap feedback="none" onPress={() => ref.current?.focus()} label={`Verification code, ${length} digits`}>
      <Row gap="md">
        {Array.from({ length }, (_, i) => {
          const active = focused && i === Math.min(value.length, length - 1);
          return (
            <View
              key={i}
              style={{
                width: 60, height: 64, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center',
                borderWidth: active || error ? 2 : 1, borderColor: error ? colors.error : active ? colors.ink : colors.borderStrong,
                backgroundColor: value[i] ? colors.surfaceSoft : colors.canvas,
              }}
            >
              <Text variant="displayXl" style={{ fontVariant: ['tabular-nums'] }}>
                {value[i] ?? ''}
              </Text>
            </View>
          );
        })}
      </Row>
      <TextInput
        ref={ref}
        value={value}
        autoFocus={autoFocus}
        onChangeText={(t) => {
          const code = t.replace(/\D/g, '').slice(0, length);
          onChange(code);
          if (code.length === length) onComplete?.(code);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={length}
        caretHidden
        style={{ position: 'absolute', opacity: 0, width: '100%', height: '100%' }}
      />
    </Tap>
  );
}

export function Switch({ value, onChange, label, disabled }: { value: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  const { colors } = useTheme();
  return (
    <RNSwitch
      accessibilityLabel={label}
      value={value}
      disabled={disabled}
      onValueChange={(v) => {
        haptic('select');
        onChange(v);
      }}
      trackColor={{ false: colors.borderStrong, true: colors.primary }}
      thumbColor="#FFFFFF"
      ios_backgroundColor={colors.borderStrong}
    />
  );
}

export function Radio({ selected }: { selected: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: selected ? 7 : 1.5, borderColor: selected ? colors.primary : colors.borderStrong, backgroundColor: colors.canvas }} />
  );
}

export function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  const { colors } = useTheme();
  return (
    <Tap
      onPress={() => onChange(!checked)}
      haptics="select"
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: layout.minTouch }}
    >
      <View
        style={{
          width: 22, height: 22, borderRadius: 6, borderWidth: checked ? 0 : 1.5, borderColor: colors.borderStrong,
          backgroundColor: checked ? colors.primary : colors.canvas, alignItems: 'center', justifyContent: 'center',
        }}
      >
        {checked ? <Icon name="Check" size={14} color={colors.onPrimary} weight="bold" /> : null}
      </View>
      <Text variant="bodySm" color="body" style={{ flex: 1 }}>
        {label}
      </Text>
    </Tap>
  );
}

export interface SearchFieldProps extends Omit<TextInputProps, 'style'> {
  value: string;
  onChangeText: (t: string) => void;
  onClear?: () => void;
}

/** Pill search field used at the top of search and list screens. */
export function SearchField({ value, onChangeText, onClear, placeholder = 'Search', ...rest }: SearchFieldProps) {
  const { colors } = useTheme();
  return (
    <View style={{ height: 48, borderRadius: radius.full, backgroundColor: colors.surfaceSoft, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.base, gap: spacing.sm, flex: 1 }}>
      <Icon name="MagnifyingGlass" size={20} color={colors.muted} />
      <TextInput
        accessibilityLabel={placeholder}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        selectionColor={colors.primary}
        returnKeyType="search"
        autoCorrect={false}
        style={[
          type('bodyMd'),
          { flex: 1, color: colors.ink, padding: 0, lineHeight: undefined },
          // @ts-expect-error web-only
          { outlineStyle: 'none' },
        ]}
        {...rest}
      />
      {value ? (
        <Tap
          label="Clear search"
          onPress={() => {
            onChangeText('');
            onClear?.();
          }}
        >
          <Icon name="XCircle" size={20} color={colors.muted} weight="fill" />
        </Tap>
      ) : null}
    </View>
  );
}
