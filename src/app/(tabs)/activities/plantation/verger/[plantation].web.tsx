import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { buildLeafletHtml, type LeafletMessage } from '@/components/leaflet-map-html';
import { MapControlButton } from '@/components/map-control-button';
import { PlantationCaptureHeader } from '@/components/plantation-capture-header';
import { PlantationCaptureToolbar } from '@/components/plantation-capture-toolbar';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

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

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const watchRef = useRef<number | null>(null);

  const [isSatellite, setIsSatellite] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isTracking, setIsTracking] = useState(false);
  const [pointCount, setPointCount] = useState(0);
  const [areaHa, setAreaHa] = useState(0);
  const [accuracy, setAccuracy] = useState<number | null>(null);

  const html = useMemo(() => buildLeafletHtml(theme.primary, { capture: true }), [theme.primary]);

  const post = useCallback((message: Record<string, unknown>) => {
    iframeRef.current?.contentWindow?.postMessage(message, '*');
  }, []);

  const stopWatch = useCallback(() => {
    if (watchRef.current != null) {
      navigator.geolocation.clearWatch(watchRef.current);
      watchRef.current = null;
    }
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const msg = event.data as LeafletMessage;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'geometry') {
        setPointCount(msg.count);
        setAreaHa(msg.areaHa);
      } else if (msg.type === 'baseLayerChanged') {
        setIsSatellite(msg.layer === 'satellite');
      }
    };
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      stopWatch();
    };
  }, [stopWatch]);

  const handleAddPoint = useCallback(() => {
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      setAccuracy(coords.accuracy ?? null);
      post({ command: 'addPoint', lat: coords.latitude, lng: coords.longitude, center: true });
    });
  }, [post]);

  const handleToggleTracking = useCallback(() => {
    if (isTracking) {
      stopWatch();
      setIsTracking(false);
      return;
    }
    if (!('geolocation' in navigator)) return;
    watchRef.current = navigator.geolocation.watchPosition(
      ({ coords }) => {
        setAccuracy(coords.accuracy ?? null);
        post({ command: 'addPoint', lat: coords.latitude, lng: coords.longitude, center: true });
      },
      undefined,
      { enableHighAccuracy: true },
    );
    setIsTracking(true);
  }, [isTracking, post, stopWatch]);

  const handleToggleVisible = useCallback(() => {
    setIsVisible((prev) => {
      const next = !prev;
      post({ command: 'setVisible', visible: next });
      return next;
    });
  }, [post]);

  const handleStop = useCallback(() => {
    stopWatch();
    setIsTracking(false);
    post({ command: 'clear' });
  }, [post, stopWatch]);

  const handleLocate = useCallback(() => {
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      setAccuracy(coords.accuracy ?? null);
      post({ command: 'setUserLocation', lat: coords.latitude, lng: coords.longitude, center: true });
    });
  }, [post]);

  const handleToggleLayer = useCallback(() => post({ command: 'toggleLayer' }), [post]);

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
        <iframe ref={iframeRef} title="Carte" srcDoc={html} style={iframeStyle} />

        <View style={styles.controls} pointerEvents="box-none">
          <MapControlButton
            icon={{ ios: 'square.3.layers.3d', android: 'layers', web: 'layers' }}
            onPress={handleToggleLayer}
            accessibilityLabel="Changer de fond de carte"
            active={isSatellite}
          />
          <MapControlButton
            icon={{ ios: 'location', android: 'my_location', web: 'my_location' }}
            onPress={handleLocate}
            accessibilityLabel="Me localiser"
          />
        </View>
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
  );
}

const iframeStyle = { flex: 1, width: '100%', height: '100%', border: 'none', backgroundColor: '#e8e8e8' } as const;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  mapArea: {
    flex: 1,
  },
  controls: {
    position: 'absolute',
    top: Spacing.three,
    right: Spacing.three,
    gap: Spacing.three,
  },
});
