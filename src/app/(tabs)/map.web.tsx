import { useCallback, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { buildLeafletHtml, type LeafletMessage } from '@/components/leaflet-map-html';
import { MapControlButton } from '@/components/map-control-button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function MapScreen() {
  const theme = useTheme();
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const [isLocating, setIsLocating] = useState(false);
  const [isSatellite, setIsSatellite] = useState(false);

  const html = useMemo(() => buildLeafletHtml(theme.primary), [theme.primary]);

  const post = useCallback((message: Record<string, unknown>) => {
    iframeRef.current?.contentWindow?.postMessage(message, '*');
  }, []);

  const handleToggleLayer = useCallback(() => {
    setIsSatellite((prev) => !prev);
    post({ command: 'toggleLayer' });
  }, [post]);

  const handleLocate = useCallback(() => {
    if (!('geolocation' in navigator)) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        post({ command: 'setUserLocation', lat: coords.latitude, lng: coords.longitude, center: true });
        setIsLocating(false);
      },
      () => setIsLocating(false),
      { enableHighAccuracy: false, timeout: 10000 },
    );
  }, [post]);

  const handleLoad = useCallback(() => {
    // Keep the layer toggle in sync if the map reports its own changes.
    window.addEventListener('message', (event: MessageEvent) => {
      const msg = event.data as LeafletMessage;
      if (msg && typeof msg === 'object' && msg.type === 'baseLayerChanged') {
        setIsSatellite(msg.layer === 'satellite');
      }
    });
  }, []);

  return (
    <View style={styles.root}>
      <AppHeader />

      <View style={styles.mapArea}>
        <iframe
          ref={iframeRef}
          title="Carte"
          srcDoc={html}
          onLoad={handleLoad}
          style={iframeStyle}
        />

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
            isBusy={isLocating}
          />
        </View>
      </View>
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
