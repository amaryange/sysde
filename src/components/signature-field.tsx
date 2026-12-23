import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Spacing } from '@/constants/theme';
import type { Signature } from '@/data/visit-report';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';
import { formatShortDate } from '@/lib/date';

import { PrimaryButton } from './primary-button';
import { ThemedText } from './themed-text';

/** Ink and paper stay fixed in both schemes: a signature reads as on paper. */
const PAPER = '#FFFFFF';
const INK = '#16325C';
const STROKE = 2.6;

const round = (value: number) => Math.round(value * 10) / 10;
type Drawing = { paths: readonly string[]; current: string };
const EMPTY_DRAWING: Drawing = { paths: [], current: '' };

function SignatureStrokes({ signature }: { signature: Signature }) {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${signature.width} ${signature.height}`}
      preserveAspectRatio="xMidYMid meet">
      {signature.paths.map((path, index) => (
        <Path
          key={index}
          d={path}
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ))}
    </Svg>
  );
}

type SignaturePadModalProps = {
  visible: boolean;
  title: string;
  signer?: string;
  onCancel: () => void;
  onConfirm: (signature: Signature) => void;
};

/**
 * Full-screen pad. Signing happens in a modal rather than inline so the stroke
 * never fights the form's scroll view for the same gesture.
 */
function SignaturePadModal({ visible, title, signer, onCancel, onConfirm }: SignaturePadModalProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isTablet = useIsTablet();
  const [size, setSize] = useState({ width: 0, height: 0 });
  // Finished strokes and the one being drawn, in one state so that lifting the
  // finger moves the stroke across in a single pure update.
  const [drawing, setDrawing] = useState<Drawing>(EMPTY_DRAWING);
  const { paths, current } = drawing;

  function reset() {
    setDrawing(EMPTY_DRAWING);
  }

  // JS-thread callbacks: a signature is a few hundred points, and state updates
  // here keep the code plain without a worklet round-trip.
  const pan = Gesture.Pan()
    .runOnJS(true)
    .minDistance(0)
    .maxPointers(1)
    .onBegin((event) => {
      // The tiny segment makes a tap leave a visible dot under round caps.
      const start = `M${round(event.x)} ${round(event.y)} l0.1 0`;
      setDrawing((previous) => ({ ...previous, current: start }));
    })
    .onUpdate((event) => {
      const point = ` L${round(event.x)} ${round(event.y)}`;
      setDrawing((previous) =>
        previous.current ? { ...previous, current: previous.current + point } : previous,
      );
    })
    .onFinalize(() => {
      setDrawing((previous) =>
        previous.current ? { paths: [...previous.paths, previous.current], current: '' } : previous,
      );
    });

  const isEmpty = paths.length === 0 && !current;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onCancel}
      onShow={reset}>
      {/* Gesture handlers need their own root inside a native modal. */}
      <GestureHandlerRootView
        style={[
          styles.modalRoot,
          { backgroundColor: theme.background, paddingTop: insets.top + Spacing.three, paddingBottom: insets.bottom + Spacing.three },
        ]}>
        <View style={[styles.modalColumn, isTablet && styles.modalColumnTablet]}>
          <View style={styles.modalHeader}>
            <Pressable
              onPress={onCancel}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Annuler la signature"
              style={[styles.iconButton, { backgroundColor: theme.backgroundElement }]}>
              <SymbolView name={{ ios: 'xmark', android: 'close' }} size={18} tintColor={theme.text} />
            </Pressable>
            <View style={styles.modalTitle}>
              <ThemedText type="smallBold" style={styles.modalTitleText} numberOfLines={1}>
                {title}
              </ThemedText>
              {signer ? (
                <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
                  {signer}
                </ThemedText>
              ) : null}
            </View>
            <Pressable
              onPress={reset}
              disabled={isEmpty}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Effacer la signature"
              style={({ pressed }) => [styles.clearButton, (isEmpty || pressed) && styles.dimmed]}>
              <ThemedText type="smallBold" themeColor="primary">
                Effacer
              </ThemedText>
            </Pressable>
          </View>

          <GestureDetector gesture={pan}>
            <View
              style={[styles.pad, { borderColor: theme.backgroundSelected }]}
              onLayout={(event) => {
                const { width, height } = event.nativeEvent.layout;
                setSize({ width: Math.round(width), height: Math.round(height) });
              }}
              accessible
              accessibilityLabel="Zone de signature. Signez avec le doigt ou un stylet.">
              <Svg width="100%" height="100%">
                {[...paths, current].filter(Boolean).map((path, index) => (
                  <Path
                    key={index}
                    d={path}
                    stroke={INK}
                    strokeWidth={STROKE}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                ))}
              </Svg>
              <View pointerEvents="none" style={styles.baselineArea}>
                <View style={styles.baseline} />
                {isEmpty && <ThemedText style={styles.placeholder}>Signez ici</ThemedText>}
              </View>
            </View>
          </GestureDetector>

          <PrimaryButton
            label="Valider la signature"
            disabled={isEmpty || size.width === 0}
            onPress={() => onConfirm({ paths: [...paths], width: size.width, height: size.height, signedAt: Date.now() })}
          />
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}

type SignatureFieldProps = {
  label: string;
  /** Who signs, shown in the pad's title. */
  signer?: string;
  value: Signature | null;
  onChange: (signature: Signature | null) => void;
  disabled?: boolean;
  /** Shown in place of "Non signé" when signing is held back for a reason. */
  disabledHint?: string;
};

/** A signature slot: shows the stroke once signed, opens the pad otherwise. */
export function SignatureField({ label, signer, value, onChange, disabled, disabledHint }: SignatureFieldProps) {
  const theme = useTheme();
  const isTablet = useIsTablet();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View style={styles.field}>
      <View style={styles.fieldHeading}>
        <ThemedText type="smallBold" style={[styles.label, isTablet && styles.labelTablet]}>
          {label}
        </ThemedText>
        {value && !disabled && (
          <Pressable onPress={() => setIsOpen(true)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Refaire : ${label}`}>
            <ThemedText type="smallBold" themeColor="primary">
              Refaire
            </ThemedText>
          </Pressable>
        )}
      </View>

      {value ? (
        <View style={[styles.preview, { borderColor: theme.backgroundSelected }]}>
          <View style={styles.previewStroke} accessible accessibilityLabel={`${label} : signé`}>
            <SignatureStrokes signature={value} />
          </View>
          <ThemedText type="small" style={styles.signedAt}>
            Signé le {formatShortDate(new Date(value.signedAt))}
          </ThemedText>
        </View>
      ) : (
        <Pressable
          onPress={() => setIsOpen(true)}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityHint="Ouvre la zone de signature"
          accessibilityState={{ disabled }}
          style={({ pressed }) => [
            styles.empty,
            { borderColor: disabled ? theme.backgroundSelected : theme.primary, backgroundColor: theme.background },
            pressed && styles.dimmed,
          ]}>
          <SymbolView
            name={{ ios: 'signature', android: 'draw' }}
            size={24}
            tintColor={disabled ? theme.textSecondary : theme.primary}
          />
          <ThemedText type="smallBold" style={{ color: disabled ? theme.textSecondary : theme.primary }}>
            {disabled ? (disabledHint ?? 'Non signé') : 'Signer'}
          </ThemedText>
        </Pressable>
      )}

      <SignaturePadModal
        visible={isOpen}
        title={label}
        signer={signer}
        onCancel={() => setIsOpen(false)}
        onConfirm={(signature) => {
          setIsOpen(false);
          onChange(signature);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: Spacing.one },
  fieldHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.two },
  label: { paddingLeft: Spacing.one, fontSize: 16, lineHeight: 22 },
  labelTablet: { fontSize: 20, lineHeight: 28 },
  empty: {
    height: 120,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
  },
  preview: {
    height: 120,
    borderWidth: 1,
    borderRadius: 18,
    backgroundColor: PAPER,
    padding: Spacing.two,
  },
  previewStroke: { flex: 1 },
  signedAt: { alignSelf: 'flex-end', fontSize: 11, lineHeight: 14, color: '#60646C' },
  dimmed: { opacity: 0.5 },
  modalRoot: { flex: 1 },
  modalColumn: { flex: 1, width: '100%', alignSelf: 'center', gap: Spacing.three, paddingHorizontal: Spacing.four },
  modalColumnTablet: { maxWidth: 900 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  modalTitle: { flex: 1, minWidth: 0 },
  modalTitleText: { fontSize: 18, lineHeight: 24 },
  iconButton: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  clearButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: Spacing.two },
  pad: {
    flex: 1,
    maxHeight: 520,
    borderWidth: 1.5,
    borderRadius: 24,
    backgroundColor: PAPER,
    overflow: 'hidden',
  },
  baselineArea: {
    position: 'absolute',
    left: Spacing.five,
    right: Spacing.five,
    bottom: '28%',
    gap: Spacing.two,
  },
  baseline: { height: 1.5, backgroundColor: '#C9CED6' },
  placeholder: { color: '#8B9099', fontSize: 15 },
});
