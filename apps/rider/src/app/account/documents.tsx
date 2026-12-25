import { useRiderStore } from '@freshlyhub/core';
import { EmptyState, Screen, spacing, useToast } from '@freshlyhub/ui-native';
import { Redirect } from 'expo-router';
import { View } from 'react-native';
import { LoadGate, Notice, useLoad } from '@/components/ui';
import { DocumentCard } from '@/features/kyc/shared';
import { isDocRequired } from '@/lib/constants';

export default function DocumentsScreen() {
  const toast = useToast();
  const load = useLoad();
  const rider = useRiderStore((s) => s.rider);
  const documents = useRiderStore((s) => s.documents);
  const uploadDocument = useRiderStore((s) => s.uploadDocument);

  if (!rider) return <Redirect href="/" />;

  const verified = documents.filter((d) => d.status === 'verified').length;

  return (
    <Screen title="Documents" subtitle={`${verified} of ${documents.length} verified`} padded>
      <LoadGate load={load} rows={5}>
        {documents.length === 0 ? (
          <EmptyState icon="IdentificationCard" title="No documents on file" body="Contact support so we can add your documents again." />
        ) : (
          <View style={{ gap: spacing.md, paddingTop: spacing.sm }}>
            <Notice tone="info" text="Replace a document when it expires or changes. A new photo is checked again before it shows as verified. Demo build: photos stay on this phone." />
            {documents.map((doc) => (
              <DocumentCard
                key={doc.id}
                doc={doc}
                required={isDocRequired(doc.id, rider.vehicle)}
                onPicked={(uri) => {
                  uploadDocument(doc.id, uri);
                  toast(`${doc.title} updated. We will check the new photo.`, { tone: 'success' });
                }}
              />
            ))}
          </View>
        )}
      </LoadGate>
    </Screen>
  );
}
