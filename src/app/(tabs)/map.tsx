import * as Location from 'expo-location';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewHandle, type WebViewMessageEvent } from '@/components/web-view';
import { toast } from 'sonner-native';

import { AppHeader } from '@/components/app-header';
import { type LeafletMessage } from '@/components/leaflet-map-html';
import { MapControlButton } from '@/components/map-control-button';
import { MAP_BASE_URL } from '@/constants/map-url';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { plantationZonesFor } from '@/data/plantation-zones';
import { ensureLocationAccess, getReliablePosition } from '@/lib/location';

export default function MapScreen() {
  const webViewRef = useRef<WebViewHandle>(null);
  const [isSatellite, setIsSatellite] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  const { user } = useAuth();
  const zones = useMemo(() => plantationZonesFor(user?.role), [user?.role]);

  const inject = useCallback((script: string) => {
    webViewRef.current?.injectJavaScript(`${script}; true;`);
  }, []);

  // Draws the plantations the agent works on and opens the map on them. Sent
  // on every `ready`, since a reloaded page starts blank; the guard keeps an
  // older cached page, without zone support, from throwing.
  const zonesPayload = useMemo(() => JSON.stringify(zones.map((zone) => ({
    name: zone.name,
    // Every zone is a plantation: the map label keeps only what tells them apart.
    label: zone.name.replace(/^PLANTATION\s+/i, ''),
    section: zone.sectionName,
    lat: zone.latitude,
    lng: zone.longitude,
    radius: zone.radiusMeters,
  }))), [zones]);
  const zonesPayloadRef = useRef(zonesPayload);
  const isMapReadyRef = useRef(false);

  const sendZones = useCallback((fit: boolean) => {
    inject(`window.SysdeMap.setZones && window.SysdeMap.setZones(${zonesPayloadRef.current}, ${fit})`);
  }, [inject]);

  useEffect(() => {
    zonesPayloadRef.current = zonesPayload;
    if (isMapReadyRef.current) sendZones(false);
  }, [zonesPayload, sendZones]);

  const handleMessage = useCallback((event: WebViewMessageEvent) => {
    try {
      const msg: LeafletMessage = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'ready') {
        isMapReadyRef.current = true;
        sendZones(true);
      }
      else if (msg.type === 'baseLayerChanged') setIsSatellite(msg.layer === 'satellite');
    } catch {
      // ignore
    }
  }, [sendZones]);

  const handleToggleLayer = useCallback(() => {
    inject('window.SysdeMap.toggleBaseLayer()');
  }, [inject]);

  const handleShowZones = useCallback(() => {
    inject('window.SysdeMap.fitZones && window.SysdeMap.fitZones()');
  }, [inject]);

  const handleLocate = useCallback(async () => {
    setIsLocating(true);
    try {
      const access = await ensureLocationAccess();
      if (access === 'denied') {
        toast.error('Accès à la position refusé', { description: "Autorisez l'accès à la position pour vous situer sur la carte." });
        return;
      }
      if (access === 'disabled') {
        toast.error('Localisation désactivée', { description: 'Activez la localisation du téléphone pour vous situer sur la carte.' });
        return;
      }
      const position = await getReliablePosition(Location.Accuracy.Balanced);
      if (!position) {
        toast.error('Position introuvable', { description: 'Aucun signal GPS pour le moment. Réessayez en extérieur.' });
        return;
      }
      const { latitude, longitude } = position.coords;
      inject(`window.SysdeMap.setUserLocation(${latitude}, ${longitude}, true)`);
    } catch {
      toast.error('Localisation impossible', { description: 'Impossible de lire la position. Réessayez dans un moment.' });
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
          source={{ uri: `${MAP_BASE_URL}?v=7` }}
          cacheEnabled={false}
          onMessage={handleMessage}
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
            isBusy={isLocating}
          />
          {zones.length > 0 && (
            <MapControlButton
              icon={{ ios: 'square.dashed', android: 'fit_screen' }}
              onPress={handleShowZones}
              accessibilityLabel={`Voir mes zones : ${zones.length} plantation${zones.length > 1 ? 's' : ''}`}
            />
          )}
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
