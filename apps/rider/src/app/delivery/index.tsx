import { useRiderStore } from '@freshlyhub/core';
import { useTheme } from '@freshlyhub/ui-native';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { GoToCustomerStage, GoToStoreStage, HandoverStage, PickupStage } from '@/features/delivery/stages';

/** The active delivery. One screen per stage, chosen from the job itself so a restart lands on the right step. */
export default function DeliveryScreen() {
  const { colors } = useTheme();
  const job = useRiderStore((s) => s.activeJob);
  const [leaving, setLeaving] = useState(false);
  const onLeaving = () => setLeaving(true);

  if (!job) return leaving ? <View style={{ flex: 1, backgroundColor: colors.canvas }} /> : <Redirect href="/(tabs)" />;

  switch (job.stage) {
    case 'accepted':
      return <GoToStoreStage job={job} onLeaving={onLeaving} />;
    case 'at_store':
      return <PickupStage job={job} onLeaving={onLeaving} />;
    case 'picked_up':
      return <GoToCustomerStage job={job} onLeaving={onLeaving} />;
    default:
      return <HandoverStage job={job} onLeaving={onLeaving} />;
  }
}
