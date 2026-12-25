import { formatPhone, useRiderStore } from '@freshlyhub/core';
import { Input, Screen, spacing, useToast } from '@freshlyhub/ui-native';
import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { BigButton } from '@/components/ui';
import { FieldLabel, FormProblem, ZonePicker } from '@/features/kyc/shared';
import { CITY } from '@/lib/constants';
import { validateName } from '@/lib/validate';

export default function EditProfileScreen() {
  const router = useRouter();
  const toast = useToast();
  const rider = useRiderStore((s) => s.rider);
  const updateProfile = useRiderStore((s) => s.updateProfile);
  const [name, setName] = useState(rider?.name ?? '');
  const [zone, setZone] = useState(rider?.zone ?? '');
  const [errors, setErrors] = useState<{ name?: string; zone?: string }>({});

  if (!rider) return <Redirect href="/" />;

  const save = () => {
    const next = { name: validateName(name), zone: zone ? undefined : 'Choose the area you want to deliver in.' };
    setErrors(next);
    if (next.name || next.zone) return;
    updateProfile({ name: name.trim().replace(/\s+/g, ' '), zone });
    toast('Profile saved.', { tone: 'success' });
    router.back();
  };

  return (
    <Screen title="Edit profile" padded footer={<BigButton title="Save changes" onPress={save} />}>
      <View style={{ gap: spacing.base, paddingTop: spacing.sm }}>
        <Input
          label="Full name"
          value={name}
          onChangeText={(t) => {
            setName(t);
            if (errors.name) setErrors((e) => ({ ...e, name: undefined }));
          }}
          autoCapitalize="words"
          error={errors.name}
          hint="Customers see your first name on their order."
        />
        <Input label="Mobile number" value={formatPhone(rider.phone)} editable={false} icon="LockKey" hint="To change your number, contact support. It is your sign-in." />
        <Input label="City" value={CITY} editable={false} icon="LockKey" />
      </View>
      <View style={{ marginTop: spacing.lg }}>
        <FieldLabel hint="You get most of your orders from this area.">Preferred zone</FieldLabel>
        <ZonePicker
          value={zone}
          onChange={(z) => {
            setZone(z);
            if (errors.zone) setErrors((e) => ({ ...e, zone: undefined }));
          }}
          error={errors.zone}
        />
      </View>
      <FormProblem show={!!errors.name || !!errors.zone} text="Check the details marked in red above." />
    </Screen>
  );
}
