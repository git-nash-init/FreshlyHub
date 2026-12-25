import { useRiderStore, type VehicleType } from '@freshlyhub/core';
import { Screen, spacing, useToast } from '@freshlyhub/ui-native';
import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { BigButton, Notice } from '@/components/ui';
import { VehicleFields } from '@/features/kyc/shared';
import { vehicleInfo } from '@/lib/constants';
import { formatVehicleNumber, validateVehicleNumber } from '@/lib/validate';

export default function VehicleScreen() {
  const router = useRouter();
  const toast = useToast();
  const rider = useRiderStore((s) => s.rider);
  const updateProfile = useRiderStore((s) => s.updateProfile);
  const hasActiveJob = useRiderStore((s) => !!s.activeJob);
  const saved = rider?.vehicleNumber ?? '';
  const [vehicle, setVehicle] = useState<VehicleType>(rider?.vehicle ?? 'scooter');
  const [number, setNumber] = useState(validateVehicleNumber(saved) ? '' : saved);
  const [error, setError] = useState<string>();

  if (!rider) return <Redirect href="/" />;

  const changedType = vehicle !== rider.vehicle;

  const save = () => {
    const needsNumber = vehicleInfo(vehicle).needsNumber;
    const problem = needsNumber ? validateVehicleNumber(number) : undefined;
    setError(problem);
    if (problem) return;
    updateProfile({ vehicle, vehicleNumber: needsNumber ? formatVehicleNumber(number) : 'Not applicable' });
    toast(changedType ? 'Vehicle saved. Add its documents next.' : 'Vehicle saved.', { tone: 'success' });
    router.back();
  };

  return (
    <Screen title="Vehicle" padded footer={<BigButton title="Save vehicle" onPress={save} disabled={hasActiveJob} />}>
      <View style={{ paddingTop: spacing.sm, gap: spacing.base }}>
        {hasActiveJob ? <Notice tone="warning" text="You cannot change your vehicle during a delivery. Finish the delivery first." /> : null}
        <VehicleFields
          vehicle={vehicle}
          onVehicle={(v) => {
            setVehicle(v);
            setError(undefined);
          }}
          number={number}
          onNumber={(v) => {
            setNumber(v);
            if (error) setError(undefined);
          }}
          numberError={error}
        />
        {changedType && vehicleInfo(vehicle).needsNumber ? <Notice tone="info" text="A different vehicle needs its own registration certificate. After saving, add the new RC photo under Documents." /> : null}
      </View>
    </Screen>
  );
}
