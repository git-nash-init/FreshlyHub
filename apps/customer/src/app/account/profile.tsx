import { formatDate, formatPhone, useAuthStore, validateEmail } from '@freshlyhub/core';
import { Avatar, Button, Card, Input, Row, Screen, Sheet, Text, goBack, spacing, useToast } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { SignInPrompt } from '@/components/account/common';

function validateName(value: string): string | undefined {
  const name = value.trim();
  if (!name) return 'Enter your name.';
  if (name.length < 2) return 'Enter at least 2 letters.';
  if (/\d/.test(name)) return 'A name cannot contain numbers.';
  return undefined;
}

export default function ProfileScreen() {
  const router = useRouter();
  const toast = useToast();
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [saving, setSaving] = useState(false);
  const [changeNumber, setChangeNumber] = useState(false);

  if (!user) return <SignInPrompt title="Edit profile" icon="UserCircle" heading="Sign in to edit your profile" body="Your name, email and mobile number are kept with your account." />;

  const changed = name.trim() !== user.name || email.trim() !== (user.email ?? '');

  const save = () => {
    if (saving) return;
    const next = { name: validateName(name), email: validateEmail(email) };
    setErrors(next);
    if (next.name || next.email) return;
    setSaving(true);
    // Stands in for the profile update request.
    setTimeout(() => {
      updateProfile({ name: name.trim(), email: email.trim() || undefined });
      setSaving(false);
      toast('Profile saved.', { tone: 'success' });
      goBack('/(tabs)/account');
    }, 600);
  };

  return (
    <Screen title="Edit profile" padded footer={<Button title="Save changes" onPress={save} loading={saving} disabled={!changed} />}>
      <View style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg }}>
        <Avatar name={name.trim() || 'You'} color={user.avatarColor} size={88} />
        <Text variant="captionSm" color="muted" align="center">
          Your initials appear on orders and messages.
        </Text>
      </View>

      <View style={{ gap: spacing.base }}>
        <Input
          label="Full name"
          value={name}
          onChangeText={(v) => {
            setName(v);
            if (errors.name) setErrors((e) => ({ ...e, name: undefined }));
          }}
          error={errors.name}
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          returnKeyType="next"
          maxLength={60}
        />
        <Input
          label="Email (optional)"
          value={email}
          onChangeText={(v) => {
            setEmail(v);
            if (errors.email) setErrors((e) => ({ ...e, email: undefined }));
          }}
          error={errors.email}
          hint="We send order receipts here."
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="done"
          onSubmitEditing={save}
        />

        <Card>
          <Row gap="md">
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="captionSm" color="muted">
                Mobile number
              </Text>
              <Text variant="bodyMd" style={{ fontVariant: ['tabular-nums'] }}>
                {formatPhone(user.phone)}
              </Text>
            </View>
            <Button title="Change" variant="secondary" size="sm" onPress={() => setChangeNumber(true)} />
          </Row>
        </Card>

        <Text variant="captionSm" color="muted">
          Member since {formatDate(user.joinedAt)}
        </Text>
      </View>

      <Sheet visible={changeNumber} onClose={() => setChangeNumber(false)} title="Change your mobile number" scroll={false}>
        <Text variant="bodyMd" color="body" style={{ marginBottom: spacing.lg }}>
          Your number is how you sign in, so a new one has to be verified. We will text a code to the new number. You stay signed in with {formatPhone(user.phone)} until the code is confirmed.
        </Text>
        <Button
          title="Verify a new number"
          onPress={() => {
            setChangeNumber(false);
            router.push('/login');
          }}
        />
        <Button title="Keep this number" variant="ghost" onPress={() => setChangeNumber(false)} style={{ marginTop: spacing.xs }} />
      </Sheet>
    </Screen>
  );
}
