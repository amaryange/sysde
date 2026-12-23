import { CameraView } from 'expo-camera';
import { Image } from 'expo-image';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { toast } from 'sonner-native';

import { Spacing } from '@/constants/theme';

import { ThemedText } from './themed-text';

const SHUTTER_SIZE = 76;
const ICON_BUTTON_SIZE = 48;

type CameraCaptureModalProps = {
  visible: boolean;
  /** Read aloud and shown above the viewfinder, e.g. "Photo du groupe". */
  title: string;
  /** A photo already on file: the modal opens on it, offering a retake. */
  currentUri?: string;
  onClose: () => void;
  onConfirm: (uri: string) => void;
};

/**
 * In-app camera. The phone's own camera app decides its own way out, and on
 * some Android builds it shows none, so the agent got stuck there. Here the
 * close button is always on screen and the system back closes the modal too.
 * Callers open it only once camera permission is granted, and remount it (via
 * `key`) on each opening so it starts from `currentUri` again.
 */
export function CameraCaptureModal({ visible, title, currentUri, onClose, onConfirm }: CameraCaptureModalProps) {
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);
  const [isReady, setIsReady] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [previewUri, setPreviewUri] = useState<string | null>(currentUri ?? null);
  // Viewing the photo on file rather than one just taken: nothing to confirm.
  const isViewingCurrent = previewUri !== null && previewUri === currentUri;

  function retake() {
    setIsReady(false);
    setPreviewUri(null);
  }

  async function capture() {
    if (!cameraRef.current || !isReady || isCapturing) return;
    setIsCapturing(true);
    try {
      // A group shot is evidence, not artwork: a lighter file uploads sooner
      // from the field.
      const picture = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      setPreviewUri(picture.uri);
    } catch {
      toast.error('Photo impossible', { description: 'La prise de vue a échoué. Réessayez.' });
    } finally {
      setIsCapturing(false);
    }
  }

  function confirm() {
    if (previewUri) onConfirm(previewUri);
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      statusBarTranslucent
      navigationBarTranslucent
      // Android back: steps back from a fresh shot to the viewfinder first,
      // then closes.
      onRequestClose={() => (previewUri && !isViewingCurrent ? retake() : onClose())}>
      <View style={styles.root}>
        {previewUri ? (
          <Image source={{ uri: previewUri }} style={StyleSheet.absoluteFill} contentFit="contain" />
        ) : (
          <CameraView
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            facing="back"
            onCameraReady={() => setIsReady(true)}
            onMountError={() => {
              toast.error('Appareil photo indisponible', { description: 'Impossible d’ouvrir l’appareil photo.' });
              onClose();
            }}
          />
        )}

        <View style={[styles.topBar, { paddingTop: insets.top + Spacing.two }]}>
          <IconButton
            icon={{ ios: 'xmark', android: 'close' }}
            label="Fermer l’appareil photo"
            onPress={onClose}
          />
          <ThemedText type="smallBold" style={styles.title} numberOfLines={1}>
            {title}
          </ThemedText>
          {/* Balances the close button so the title stays centred. */}
          <View style={styles.iconButtonSpacer} />
        </View>

        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + Spacing.four }]}>
          {previewUri ? (
            <View style={styles.previewActions}>
              <PillButton label="Reprendre" onPress={retake} />
              {isViewingCurrent ? (
                <PillButton label="Fermer" onPress={onClose} filled />
              ) : (
                <PillButton label="Utiliser la photo" onPress={confirm} filled />
              )}
            </View>
          ) : (
            <Pressable
              onPress={capture}
              disabled={!isReady || isCapturing}
              accessibilityRole="button"
              accessibilityLabel="Prendre la photo"
              accessibilityState={{ disabled: !isReady, busy: isCapturing }}
              style={({ pressed }) => [styles.shutter, { opacity: !isReady ? 0.5 : pressed ? 0.8 : 1 }]}>
              {isCapturing ? <ActivityIndicator color="#000000" /> : <View style={styles.shutterCore} />}
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}

function IconButton({ icon, label, onPress }: { icon: SymbolViewProps['name']; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
      <SymbolView name={icon} size={24} tintColor="#FFFFFF" />
    </Pressable>
  );
}

function PillButton({ label, onPress, filled }: { label: string; onPress: () => void; filled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.pill, filled ? styles.pillFilled : styles.pillOutline, pressed && styles.pressed]}>
      <ThemedText type="smallBold" style={[styles.pillLabel, { color: filled ? '#000000' : '#FFFFFF' }]}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

// The camera is always shown on black, whatever the app's colour scheme: the
// viewfinder needs a neutral frame and white controls read on any scene.
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000000' },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.two,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  title: { flex: 1, textAlign: 'center', color: '#FFFFFF', fontSize: 17 },
  iconButton: {
    width: ICON_BUTTON_SIZE,
    height: ICON_BUTTON_SIZE,
    borderRadius: ICON_BUTTON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  iconButtonSpacer: { width: ICON_BUTTON_SIZE },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingTop: Spacing.four,
    paddingHorizontal: Spacing.four,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  shutter: {
    width: SHUTTER_SIZE,
    height: SHUTTER_SIZE,
    borderRadius: SHUTTER_SIZE / 2,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterCore: {
    width: SHUTTER_SIZE - 16,
    height: SHUTTER_SIZE - 16,
    borderRadius: (SHUTTER_SIZE - 16) / 2,
    backgroundColor: '#FFFFFF',
  },
  previewActions: { flexDirection: 'row', gap: Spacing.three, width: '100%', maxWidth: 480 },
  pill: { flex: 1, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  pillFilled: { backgroundColor: '#FFFFFF' },
  pillOutline: { borderWidth: 2, borderColor: '#FFFFFF' },
  pillLabel: { fontSize: 16 },
  pressed: { opacity: 0.7 },
});
