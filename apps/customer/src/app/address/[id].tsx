import { useAddressStore } from '@freshlyhub/core';
import { EmptyState, Screen } from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { AddressForm } from '@/components/buy/AddressForm';

/** Edit or delete a saved address. */
export default function EditAddressScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const current = useAddressStore((s) => s.addresses.find((a) => a.id === id));
  // Keep the address this screen opened with, so the form stays put while a delete animates the screen away.
  const [address] = useState(current);

  if (!address) {
    return (
      <Screen title="Edit address">
        <EmptyState
          icon="MapPin"
          title="We could not find this address"
          body="It may have been deleted. You can add it again in a minute."
          actionLabel="Add a new address"
          onAction={() => router.replace('/address/new')}
        />
      </Screen>
    );
  }
  return <AddressForm existing={address} />;
}
