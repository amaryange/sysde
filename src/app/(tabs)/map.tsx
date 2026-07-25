import * as Location from 'expo-location';
import { useCallback, useRef, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { AppHeader } from '@/components/app-header';
import { type LeafletMessage } from '@/components/leaflet-map-html';
import { MapControlButton } from '@/components/map-control-button';
import { MAP_BASE_URL } from '@/constants/map-url';
import { Spacing } from '@/constants/theme';
import { ensureLocationPermission, getReliablePosition } from '@/lib/location';

export default function MapScreen() {
  const webViewRef = useRef<WebView>(null);
  const [isSatellite, setIsSatellite] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  const inject = useCallback((script: string) => {
    webViewRef.current?.injectJavaScript(`${script}; true;`);
  }, []);

  const handleMessage = useCallback((event: WebViewMessageEvent) => {
    try {
      const msg: LeafletMessage = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'baseLayerChanged') setIsSatellite(msg.layer === 'satellite');
    } catch {
      // ignore
    }
  }, []);

  const handleToggleLayer = useCallback(() => {
    inject('window.SysdeMap.toggleBaseLayer()');
  }, [inject]);

  const handleLocate = useCallback(async () => {
    setIsLocating(true);
    try {
      if (!(await ensureLocationPermission())) {
        Alert.alert('Localisation désactivée', "Autorisez l'accès à la position pour vous situer sur la carte.");
        return;
      }
      const position = await getReliablePosition(Location.Accuracy.Balanced);
      if (!position) {
        Alert.alert('Position introuvable', 'Aucun signal GPS pour le moment. Réessayez en extérieur.');
        return;
      }
      const { latitude, longitude } = position.coords;
      inject(`window.SysdeMap.setUserLocation(${latitude}, ${longitude}, true)`);
    } finally {
      setIsLocating(false);
    }
  }, [inject]);

  return (
    <View style={styles.root}>
      <AppHeader />

      <View style={styles.mapArea}>
        <WebView
          ref={webViewRef}
          style={styles.webview}
          source={{ uri: `${MAP_BASE_URL}?v=3` }}
          cacheEnabled={false}
          onMessage={handleMessage}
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
