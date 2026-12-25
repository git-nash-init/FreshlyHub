import { useRiderStore } from '@freshlyhub/core';
import { spacing, useToast } from '@freshlyhub/ui-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Notice } from '@/components/ui';
import { DocumentCard, FormProblem, KycStep, nextKycHref, useKycProgress } from '@/features/kyc/shared';
import { isDocRequired } from '@/lib/constants';

export default function KycDocumentsScreen() {
  const router = useRouter();
  const toast = useToast();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const rider = useRiderStore((s) => s.rider);
  const documents = useRiderStore((s) => s.documents);
  const uploadDocument = useRiderStore((s) => s.uploadDocument);
  const { missingDocs, vehicle } = useKycProgress();
  const [tried, setTried] = useState(false);

  if (!rider) return <Redirect href="/" />;

  const submit = () => {
    setTried(true);
    if (missingDocs.length > 0) return;
    if (from === 'review') router.back();
    else router.replace(nextKycHref('documents'));
  };

  const names = missingDocs.map((d) => d.title.toLowerCase());
  const missingText = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];

  return (
    <KycStep step="documents" title="Documents" intro="Add one clear photo of each document. All four corners should be visible and the text easy to read." onSubmit={submit}>
      <Notice tone="info" text="Demo build: photos stay on this phone. Nothing is uploaded to FreshlyHub." />
      <View style={{ gap: spacing.md, marginTop: spacing.base }}>
        {documents.map((doc) => (
          <DocumentCard
            key={doc.id}
            doc={doc}
            required={isDocRequired(doc.id, vehicle)}
            onPicked={(uri) => {
              uploadDocument(doc.id, uri);
              toast(`${doc.title} added.`, { tone: 'success' });
            }}
          />
        ))}
      </View>
      <FormProblem show={tried && missingDocs.length > 0} text={`Add a photo of your ${missingText} to continue.`} />
    </KycStep>
  );
}
