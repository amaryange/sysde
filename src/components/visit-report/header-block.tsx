import * as Location from 'expo-location';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { Coordinates, ReportHeader } from '@/data/visit-report';
import { useTheme } from '@/hooks/use-theme';
import { formatShortDate, parseCalendarDate } from '@/lib/date';
import { ensureLocationAccess, getReliablePosition } from '@/lib/location';

import { ChoiceGroup, FieldGrid, FormSection, ReadOnlyGrid, SourceLegend, YES_NO } from './form-kit';

type HeaderBlockProps = {
  header: ReportHeader;
  onChange: (patch: Partial<ReportHeader>) => void;
  readOnly: boolean;
};

type LocateState = 'idle' | 'locating' | 'denied' | 'disabled' | 'failed';

const formatDegrees = (value: number) => value.toFixed(6);

type PositionResult = { ok: true; coordinates: Coordinates } | { ok: false; reason: 'denied' | 'disabled' | 'failed' };

/** One GPS fix, as the coordinates the form records. */
async function readPosition(): Promise<PositionResult> {
  const access = await ensureLocationAccess();
  if (access !== 'granted') return { ok: false, reason: access };
  const position = await getReliablePosition(Location.Accuracy.High, 60_000);
  if (!position) return { ok: false, reason: 'failed' };
  return {
    ok: true,
    coordinates: {
      x: position.coords.longitude,
      y: position.coords.latitude,
      z: position.coords.altitude ?? null,
      accuracy: position.coords.accuracy ?? null,
    },
  };
}

export function HeaderBlock({ header, onChange, readOnly }: HeaderBlockProps) {
  const theme = useTheme();
  // The position is taken as soon as the report opens on site, once: the
  // block starts out locating rather than flipping to it inside the effect.
  const shouldLocate = !readOnly && !header.coordinates;
  const [locateState, setLocateState] = useState<LocateState>(shouldLocate ? 'locating' : 'idle');

  function apply(result: PositionResult) {
    if (result.ok) {
      // Safe from a stale closure: the screen applies patches to its latest state.
      onChange({ coordinates: result.coordinates });
      setLocateState('idle');
    } else {
      setLocateState(result.reason);
    }
  }

  function locate() {
    setLocateState('locating');
    void readPosition().then(apply);
  }

  useEffect(() => {
    if (!shouldLocate) return;
    let cancelled = false;
    void readPosition().then((result) => {
      if (!cancelled) apply(result);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { coordinates } = header;
  const locateMessage =
    locateState === 'locating'
      ? 'Localisation en cours…'
      : locateState === 'denied'
        ? 'Localisation refusée : autorisez-la pour enregistrer les coordonnées.'
        : locateState === 'disabled'
          ? 'Localisation du téléphone désactivée : activez-la, puis actualisez.'
        : locateState === 'failed'
          ? 'Aucune position reçue. Placez-vous dans un endroit dégagé, puis réessayez.'
          : coordinates?.accuracy != null
            ? `Précision : ± ${Math.round(coordinates.accuracy)} m`
            : null;

  return (
    <View style={styles.block}>
      <SourceLegend />

      <FormSection title="Visite">
        <ReadOnlyGrid
          items={[
            { label: 'N° de rapport', value: header.reportNumber, source: 'auto' },
            { label: 'Date de visite', value: formatShortDate(parseCalendarDate(header.visitDate)), source: 'auto' },
            { label: 'Heure de début', value: header.startTime, source: 'auto' },
          ]}
        />
      </FormSection>

      <FormSection title="Localisation administrative">
        <ReadOnlyGrid
          columns={2}
          items={[
            { label: 'Secteur', value: header.sector, source: 'prefilled' },
            { label: 'Lot', value: header.lot, source: 'prefilled' },
            { label: 'Section', value: header.section, source: 'prefilled' },
            { label: 'Village', value: header.village, source: 'prefilled' },
          ]}
        />
      </FormSection>

      <FormSection title="Planteur" hint="Pré-rempli depuis la fiche plantation : corrigez si nécessaire.">
        <FieldGrid>
          <TextField
            label="Nom du planteur"
            value={header.planterName}
            onChangeText={(planterName) => onChange({ planterName })}
            editable={!readOnly}
            autoCapitalize="characters"
          />
          <TextField
            label="Matricule planteur (APROMAC)"
            value={header.planterMatricule}
            onChangeText={(planterMatricule) => onChange({ planterMatricule })}
            editable={!readOnly}
            autoCapitalize="characters"
            placeholder="APR-00-00000"
          />
          <TextField
            label="Téléphone / Email"
            value={header.planterContact}
            onChangeText={(planterContact) => onChange({ planterContact })}
            editable={!readOnly}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <ChoiceGroup
            label="Résident"
            options={YES_NO}
            value={header.resident}
            onChange={(resident) => onChange({ resident })}
            disabled={readOnly}
          />
        </FieldGrid>
      </FormSection>

      <FormSection
        title="Coordonnées géographiques"
        hint={locateMessage ?? undefined}
        action={
          readOnly ? null : (
            <Pressable
              onPress={locate}
              disabled={locateState === 'locating'}
              accessibilityRole="button"
              accessibilityLabel="Actualiser la position GPS"
              style={({ pressed }) => [
                styles.locateButton,
                { backgroundColor: `${theme.primary}1F` },
                (pressed || locateState === 'locating') && styles.dimmed,
              ]}>
              <SymbolView name={{ ios: 'location.fill', android: 'my_location' }} size={16} tintColor={theme.primary} />
              <ThemedText type="smallBold" themeColor="primary">
                {coordinates ? 'Actualiser' : 'Localiser'}
              </ThemedText>
            </Pressable>
          )
        }>
        <ReadOnlyGrid
          items={[
            { label: 'X (longitude)', value: coordinates ? formatDegrees(coordinates.x) : undefined, source: 'auto' },
            { label: 'Y (latitude)', value: coordinates ? formatDegrees(coordinates.y) : undefined, source: 'auto' },
            {
              label: 'Z (altitude)',
              value: coordinates ? (coordinates.z != null ? `${Math.round(coordinates.z)} m` : 'Non fournie') : undefined,
              source: 'auto',
            },
          ]}
        />
      </FormSection>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: Spacing.three },
  locateButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    borderRadius: 14,
    paddingHorizontal: Spacing.three,
  },
  dimmed: { opacity: 0.6 },
});
