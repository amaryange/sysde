import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const FAB_SIZE = 56;
const MINI_SIZE = 52;
const STEP = MINI_SIZE + 14;

type Action = {
  icon: SymbolViewProps['name'];
  color: string;
  onPress: () => void;
  label: string;
  disabled?: boolean;
};

type PlantationCaptureToolbarProps = {
  isTracking: boolean;
  isVisible: boolean;
  hasPoints: boolean;
  onAddPoint: () => void;
  onToggleTracking: () => void;
  onToggleVisible: () => void;
  onStop: () => void;
};

export function PlantationCaptureToolbar({
  isTracking,
  isVisible,
  hasPoints,
  onAddPoint,
  onToggleTracking,
  onToggleVisible,
  onStop,
}: PlantationCaptureToolbarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const [open, setOpen] = useState(false);
  const [progress] = useState(() => new Animated.Value(0));

  const animateTo = (value: number) => {
    Animated.timing(progress, { toValue: value, duration: 180, useNativeDriver: true }).start();
  };

  const toggle = () => {
    animateTo(open ? 0 : 1);
    setOpen((prev) => !prev);
  };

  const close = () => {
    animateTo(0);
    setOpen(false);
  };

  const runAction = (fn: () => void) => {
    fn();
    close();
  };

  const actions: Action[] = [
    {
      icon: { ios: 'mappin', android: 'location_on', web: 'location_on' },
      color: theme.primary,
      onPress: onAddPoint,
      label: 'Ajouter un point',
    },
    {
      icon: isTracking
        ? { ios: 'pause.fill', android: 'pause', web: 'pause' }
        : { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' },
      color: '#2F6BF6',
      onPress: onToggleTracking,
      label: isTracking ? 'Mettre en pause le suivi' : 'Démarrer le suivi',
    },
    {
      icon: isVisible
        ? { ios: 'eye.slash.fill', android: 'visibility_off', web: 'visibility_off' }
        : { ios: 'eye.fill', android: 'visibility', web: 'visibility' },
      color: '#7A7F87',
      onPress: onToggleVisible,
      label: isVisible ? 'Masquer le tracé' : 'Afficher le tracé',
    },
    {
      icon: { ios: 'stop.fill', android: 'stop', web: 'stop' },
      color: theme.statusPending,
      onPress: onStop,
      label: 'Arrêter et effacer le relevé',
      disabled: !hasPoints && !isTracking,
    },
  ];

  const rotate = progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] });

  return (
    <>
      {open && <Pressable style={styles.backdrop} onPress={close} accessibilityLabel="Fermer le menu" />}

      <View style={[styles.container, { right: Spacing.four, bottom: insets.bottom + Spacing.four }]} pointerEvents="box-none">
        {actions.map((action, index) => {
          const translateY = progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, -(index + 1) * STEP],
          });
          const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] });

          return (
            <Animated.View
              key={action.label}
              pointerEvents={open ? 'auto' : 'none'}
              style={[styles.actionSlot, { opacity: progress, transform: [{ translateY }, { scale }] }]}>
              <Pressable
                onPress={() => runAction(action.onPress)}
                disabled={action.disabled}
                accessibilityRole="button"
                accessibilityLabel={action.label}
                style={({ pressed }) => [
                  styles.miniFab,
                  { backgroundColor: action.color },
                  action.disabled && styles.disabled,
                  pressed && !action.disabled && styles.pressed,
                ]}>
                <SymbolView name={action.icon} size={24} tintColor="#ffffff" />
              </Pressable>
            </Animated.View>
          );
        })}

        <Pressable
          onPress={toggle}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          accessibilityLabel={open ? 'Fermer les actions' : 'Ouvrir les actions'}
          style={({ pressed }) => [styles.fab, { backgroundColor: theme.primary }, pressed && styles.pressed]}>
          <Animated.View style={{ transform: [{ rotate }] }}>
            <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={30} tintColor="#ffffff" />
          </Animated.View>
        </Pressable>
      </View>
    </>
  );
}

const shadow = Platform.select({
  web: { boxShadow: '0 3px 8px rgba(0, 0, 0, 0.3)' },
  default: {
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
});

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  container: {
    position: 'absolute',
    width: FAB_SIZE,
    alignItems: 'center',
  },
  fab: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  actionSlot: {
    position: 'absolute',
    bottom: 0,
    width: FAB_SIZE,
    alignItems: 'center',
  },
  miniFab: {
    width: MINI_SIZE,
    height: MINI_SIZE,
    borderRadius: MINI_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.85,
  },
});
