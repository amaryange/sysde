import { useCameraPermissions } from 'expo-camera';
import { useState } from 'react';
import { toast } from 'sonner-native';

import { CameraCaptureModal } from '@/components/camera-capture-modal';
import { type GroupPhoto } from '@/data/training';

type Options = {
  photo?: GroupPhoto;
  onCapture: (photo: GroupPhoto) => void;
};

/**
 * Camera permission plus the in-app camera, for whatever control triggers it.
 * Render `modal` once next to that control and call `open` from it: it shows
 * the photo on file when there is one, the viewfinder otherwise.
 */
export function useGroupPhotoCapture({ photo, onCapture }: Options) {
  const [permission, requestPermission] = useCameraPermissions();
  const [isRequesting, setIsRequesting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  // Bumped on each opening so the modal remounts from the photo on file.
  const [openCount, setOpenCount] = useState(0);

  function show() {
    setOpenCount((count) => count + 1);
    setIsOpen(true);
  }

  async function open() {
    if (permission?.granted) {
      show();
      return;
    }
    setIsRequesting(true);
    try {
      const next = await requestPermission();
      if (next.granted) {
        show();
      } else {
        toast.error('Appareil photo désactivé', {
          description: 'Autorisez l’accès à l’appareil photo pour prendre la photo du groupe.',
        });
      }
    } finally {
      setIsRequesting(false);
    }
  }

  function confirm(uri: string) {
    setIsOpen(false);
    onCapture({ uri, takenAt: new Date() });
    toast.success('Photo du groupe enregistrée');
  }

  const modal = (
    <CameraCaptureModal
      key={openCount}
      visible={isOpen}
      title="Photo du groupe"
      currentUri={photo?.uri}
      onClose={() => setIsOpen(false)}
      onConfirm={confirm}
    />
  );

  return { open, isRequesting, modal };
}
