import { formatPhone, useRiderStore, validatePhone } from '@freshlyhub/core';
import { Input, spacing } from '@freshlyhub/ui-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { FieldLabel, FormProblem, KycStep, ZonePicker, nextKycHref } from '@/features/kyc/shared';
import { CITY } from '@/lib/constants';
import { validateName } from '@/lib/validate';
import { useLocalStore } from '@/store/local';

export default function KycPersonalScreen() {
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const rider = useRiderStore((s) => s.rider);
  const application = useRiderStore((s) => s.application);
  const saveApplication = useRiderStore((s) => s.saveApplication);
  const primary = useLocalStore((s) => s.emergencyContacts.find((c) => c.id === 'primary'));
  const saveContact = useLocalStore((s) => s.saveContact);
  const setKycStep = useLocalStore((s) => s.setKycStep);

  const [name, setName] = useState(application?.name ?? rider?.name ?? '');
  const [zone, setZone] = useState(application?.zone ?? '');
  const [contactName, setContactName] = useState(primary?.name ?? '');
  const [contactPhone, setContactPhone] = useState(application?.emergencyContact ?? '');
  const [errors, setErrors] = useState<{ name?: string; zone?: string; contactName?: string; contactPhone?: string }>({});

  if (!rider) return <Redirect href="/" />;

  const submit = () => {
    const contactProblem = validatePhone(contactPhone);
    const next = {
      name: validateName(name),
      zone: zone ? undefined : 'Choose the area you want to deliver in.',
      contactName: contactName.trim() ? undefined : 'Enter the name of someone we can call in an emergency.',
      contactPhone: contactProblem
        ? contactProblem.replace('your mobile number', 'their mobile number')
        : contactPhone === rider.phone
          ? 'This is your own number. Enter the number of a family member or friend.'
          : undefined,
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    saveApplication({
      name: name.trim().replace(/\s+/g, ' '),
      city: CITY,
      zone,
      vehicle: application?.vehicle ?? rider.vehicle,
      vehicleNumber: application?.vehicleNumber ?? '',
      emergencyContact: contactPhone,
    });
    saveContact({ id: 'primary', name: contactName.trim(), phone: contactPhone, relation: primary?.relation ?? 'Emergency contact' });
    setKycStep('personal', true);
    if (from === 'review') router.back();
    else router.replace(nextKycHref('personal'));
  };

  const clear = (key: keyof typeof errors) => errors[key] && setErrors((e) => ({ ...e, [key]: undefined }));

  return (
    <KycStep step="personal" title="Personal details" intro={`You are registering with ${formatPhone(rider.phone)}. Use your name as it appears on your Aadhaar card.`} onSubmit={submit}>
      <View style={{ gap: spacing.base }}>
        <Input
          label="Full name"
          value={name}
          onChangeText={(t) => {
            setName(t);
            clear('name');
          }}
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          error={errors.name}
          returnKeyType="next"
        />
        <Input label="City" value={CITY} editable={false} icon="LockKey" hint="FreshlyHub delivers only in Guwahati for now." />
      </View>

      <View style={{ marginTop: spacing.lg }}>
        <FieldLabel hint="You will get most of your orders from here. You can change it later.">Preferred zone</FieldLabel>
        <ZonePicker
          value={zone}
          onChange={(z) => {
            setZone(z);
            clear('zone');
          }}
          error={errors.zone}
        />
      </View>

      <View style={{ marginTop: spacing.lg, gap: spacing.base }}>
        <FieldLabel hint="A family member or friend we can call if something happens to you on a delivery.">Emergency contact</FieldLabel>
        <Input
          label="Their name"
          value={contactName}
          onChangeText={(t) => {
            setContactName(t);
            clear('contactName');
          }}
          autoCapitalize="words"
          error={errors.contactName}
          returnKeyType="next"
        />
        <Input
          label="Their mobile number"
          prefix="+91"
          value={contactPhone}
          onChangeText={(t) => {
            setContactPhone(t.replace(/\D/g, '').slice(0, 10));
            clear('contactPhone');
          }}
          keyboardType="number-pad"
          maxLength={10}
          error={errors.contactPhone}
          returnKeyType="done"
        />
      </View>
      <FormProblem show={Object.values(errors).some(Boolean)} text="Some details need correcting. Check the fields marked in red above." />
    </KycStep>
  );
}
