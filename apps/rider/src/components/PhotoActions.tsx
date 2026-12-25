import { Button, Row, spacing } from '@freshlyhub/ui-native';
import { useState } from 'react';
import { View } from 'react-native';
import { Notice } from './ui';
import { openAppSettings } from '@/lib/links';
import { CAMERA_DENIED_COPY, cameraAvailable, pickPhoto, type PhotoSource } from '@/lib/photo';

/**
 * "Take photo" and "Choose photo" with every failure handled in place:
 * camera refused, camera blocked in settings, picker error. On the web only the file chooser is offered.
 */
export function PhotoActions({ onPicked, hasPhoto, what }: { onPicked: (uri: string) => void; hasPhoto?: boolean; /** Names the photo for screen readers, e.g. "Aadhaar card". */ what: string }) {
  const [busy, setBusy] = useState<PhotoSource>();
  const [problem, setProblem] = useState<{ text: string; settings?: boolean }>();

  const run = async (source: PhotoSource) => {
    setBusy(source);
    setProblem(undefined);
    const result = await pickPhoto(source);
    setBusy(undefined);
    if (result.status === 'picked') onPicked(result.uri);
    else if (result.status === 'denied') setProblem(result.canAskAgain ? { text: CAMERA_DENIED_COPY.askAgain } : { text: CAMERA_DENIED_COPY.blocked, settings: true });
    else if (result.status === 'error') setProblem({ text: result.message });
  };

  return (
    <View style={{ gap: spacing.sm }} accessibilityLabel={`Photo of ${what}`}>
      <Row gap="sm">
        {cameraAvailable ? (
          <Button title={hasPhoto ? 'Retake' : 'Take photo'} icon="Camera" variant="secondary" onPress={() => run('camera')} loading={busy === 'camera'} disabled={!!busy} style={{ flex: 1 }} />
        ) : null}
        <Button title={hasPhoto && !cameraAvailable ? 'Change photo' : 'Choose photo'} icon="Image" variant="secondary" onPress={() => run('library')} loading={busy === 'library'} disabled={!!busy} style={{ flex: 1 }} />
      </Row>
      {problem ? (
        <View accessibilityLiveRegion="polite">
          <Notice tone="error" text={problem.text} actionLabel={problem.settings ? 'Open settings' : undefined} onAction={problem.settings ? () => void openAppSettings() : undefined} />
        </View>
      ) : null}
    </View>
  );
}
