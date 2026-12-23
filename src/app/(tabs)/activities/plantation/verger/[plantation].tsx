import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { WebView, type WebViewHandle, type WebViewMessageEvent } from '@/components/web-view';
import { toast } from 'sonner-native';

import { type LeafletMessage } from '@/components/leaflet-map-html';
import { MapControlButton } from '@/components/map-control-button';
import { PlantationCaptureHeader } from '@/components/plantation-capture-header';
import { PlantationCaptureToolbar } from '@/components/plantation-capture-toolbar';
import { MAP_BASE_URL } from '@/constants/map-url';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { ensureLocationAccess, getReliablePosition } from '@/lib/location';

function formatArea(ha: number): string {
  if (!ha) return '—';
  if (ha < 0.01) return `${Math.round(ha * 10000)} m²`;
  return `${ha.toFixed(2)} ha`;
}

function formatAccuracy(meters: number | null): string {
  return meters == null ? '—' : `${Math.round(meters)} m`;
}

export default function PlantationCaptureScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { plantation } = useLocalSearchParams<{ plantation: string }>();
  const title = plantation ?? 'Plantation';

  const webViewRef = useRef<WebViewHandle>(null);
  const watchRef = useRef<Location.LocationSubscription | null>(null);

  const [isSatellite, setIsSatellite] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isTracking, setIsTracking] = useState(false);
  const [pointCount, setPointCount] = useState(0);
  const [areaHa, setAreaHa] = useState(0);
  const [accuracy, setAccuracy] = useState<number | null>(null);

  const mapUri = useMemo(
    () => `${MAP_BASE_URL}?capture=1&primary=${encodeURIComponent(theme.primary)}&v=3`,
    [theme.primary],
  );

  const inject = useCallback((script: string) => {
    webViewRef.current?.injectJavaScript(`${script}; true;`);
  }, []);

  const stopWatch = useCallback(() => {
    watchRef.current?.remove();
    watchRef.current = null;
  }, []);

  useEffect(() => stopWatch, [stopWatch]);

  const ensurePermission = useCallback(async () => {
    const access = await ensureLocationAccess();
    if (access === 'denied') {
      toast.error('Accès à la position refusé', { description: "Autorisez l'accès à la position pour relever la plantation." });
    } else if (access === 'disabled') {
      toast.error('Localisation désactivée', { description: 'Activez la localisation du téléphone pour relever la plantation.' });
    }
    return access === 'granted';
  }, []);

  const handleMessage = useCallback((event: WebViewMessageEvent) => {
    try {
      const msg: LeafletMessage = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'geometry') {
        setPointCount(msg.count);
        setAreaHa(msg.areaHa);
      } else if (msg.type === 'baseLayerChanged') {
        setIsSatellite(msg.layer === 'satellite');
      }
    } catch {
      // Ignore malformed messages.
    }
  }, []);

  const handleAddPoint = useCallback(async () => {
    if (!(await ensurePermission())) return;
    const position = await getReliablePosition(Location.Accuracy.High);
    if (!position) {
      toast.error('Position indisponible', { description: 'Aucun signal GPS. Activez la localisation et réessayez en extérieur.' });
      return;
    }
    setAccuracy(position.coords.accuracy ?? null);
    const { latitude, longitude } = position.coords;
    inject(`window.SysdeMap.addPoint(${latitude}, ${longitude}, true)`);
  }, [ensurePermission, inject]);

  const handleToggleTracking = useCallback(async () => {
    if (isTracking) {
      stopWatch();
      setIsTracking(false);
      return;
    }
    if (!(await ensurePermission())) return;
    try {
      watchRef.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 5, timeInterval: 2000 },
        (position) => {
          setAccuracy(position.coords.accuracy ?? null);
          const { latitude, longitude } = position.coords;
          inject(`window.SysdeMap.addPoint(${latitude}, ${longitude}, true)`);
        },
      );
      setIsTracking(true);
    } catch {
      toast.error('Suivi impossible', { description: "Impossible de démarrer le suivi GPS. Vérifiez la localisation de l'appareil." });
    }
  }, [isTracking, ensurePermission, inject, stopWatch]);

  const handleToggleVisible = useCallback(() => {
    setIsVisible((prev) => {
      const next = !prev;
      inject(`window.SysdeMap.setVisible(${next})`);
      return next;
    });
  }, [inject]);

  const handleStop = useCallback(() => {
    Alert.alert('Arrêter le relevé', 'Effacer les points enregistrés pour cette plantation ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Effacer',
        style: 'destructive',
        onPress: () => {
          stopWatch();
          setIsTracking(false);
          inject('window.SysdeMap.clear()');
        },
      },
    ]);
  }, [inject, stopWatch]);

  const handleLocate = useCallback(async () => {
    if (!(await ensurePermission())) return;
    const position = await getReliablePosition(Location.Accuracy.Balanced);
    if (!position) {
      toast.error('Position indisponible', { description: 'Aucun signal GPS pour le moment.' });
      return;
    }
    setAccuracy(position.coords.accuracy ?? null);
    const { latitude, longitude } = position.coords;
    inject(`window.SysdeMap.setUserLocation(${latitude}, ${longitude}, true)`);
  }, [ensurePermission, inject]);

  const handleToggleLayer = useCallback(() => {
    inject('window.SysdeMap.toggleBaseLayer()');
  }, [inject]);

  const handleBack = useCallback(() => {
    stopWatch();
    router.back();
  }, [router, stopWatch]);

  return (
    <View style={styles.root}>
      <PlantationCaptureHeader
        title={title}
        areaLabel={formatArea(areaHa)}
        accuracyLabel={formatAccuracy(accuracy)}
        onBack={handleBack}
      />

      <View style={styles.mapArea}>
        <WebView
          ref={webViewRef}
          source={{ uri: mapUri }}
          cacheEnabled={false}
          onMessage={handleMessage}
          style={styles.webview}
        />

        <View style={styles.controls} pointerEvents="box-none">
          <MapControlButton
            icon={{ ios: 'square.3.layers.3d', android: 'layers' }}
            onPress={handleToggleLayer}
            accessibilityLabel="Changer de fond de carte"
            active={isSatellite}
          />
          <MapControlButton
            icon={{ ios: 'location', android: 'my_location' }}
            onPress={handleLocate}
            accessibilityLabel="Me localiser"
          />
        </View>

        <PlantationCaptureToolbar
          isTracking={isTracking}
          isVisible={isVisible}
          hasPoints={pointCount > 0}
          onAddPoint={handleAddPoint}
          onToggleTracking={handleToggleTracking}
          onToggleVisible={handleToggleVisible}
          onStop={handleStop}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  mapArea: {
    flex: 1,
  },
  webview: {
    flex: 1,
    backgroundColor: '#e8e8e8',
  },
  controls: {
    position: 'absolute',
    top: Spacing.three,
    right: Spacing.three,
    gap: Spacing.three,
  },
});
