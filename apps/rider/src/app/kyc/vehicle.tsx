import { useRiderStore, type VehicleType } from '@freshlyhub/core';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KycStep, VehicleFields, nextKycHref } from '@/features/kyc/shared';
import { CITY, vehicleInfo } from '@/lib/constants';
import { formatVehicleNumber, validateVehicleNumber } from '@/lib/validate';
import { useLocalStore } from '@/store/local';

export default function KycVehicleScreen() {
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const rider = useRiderStore((s) => s.rider);
  const application = useRiderStore((s) => s.application);
  const saveApplication = useRiderStore((s) => s.saveApplication);
  const setKycStep = useLocalStore((s) => s.setKycStep);
  const saved = application?.vehicleNumber ?? '';

  const [vehicle, setVehicle] = useState<VehicleType>(application?.vehicle ?? rider?.vehicle ?? 'scooter');
  const [number, setNumber] = useState(validateVehicleNumber(saved) ? '' : saved);
  const [error, setError] = useState<string>();

  if (!rider) return <Redirect href="/" />;

  const submit = () => {
    const needsNumber = vehicleInfo(vehicle).needsNumber;
    const problem = needsNumber ? validateVehicleNumber(number) : undefined;
    setError(problem);
    if (problem) return;
    saveApplication({
      name: application?.name ?? rider.name,
      city: CITY,
      zone: application?.zone ?? rider.zone,
      emergencyContact: application?.emergencyContact ?? '',
      vehicle,
      vehicleNumber: needsNumber ? formatVehicleNumber(number) : 'Not applicable',
    });
    setKycStep('vehicle', true);
    if (from === 'review') router.back();
    else router.replace(nextKycHref('vehicle'));
  };

  return (
    <KycStep step="vehicle" title="Vehicle" intro="Choose what you will deliver on. This decides which documents we ask for." onSubmit={submit}>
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
    </KycStep>
  );
}
