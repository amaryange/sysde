import { StyleSheet, View, type KeyboardTypeOptions } from 'react-native';

import { TextField } from '@/components/text-field';
import { Spacing } from '@/constants/theme';
import { parcelTotals, PARCEL_FIELDS, type Parcel } from '@/data/visit-report';

import {
  AddRowButton,
  FieldGrid,
  FormSection,
  ReadOnlyGrid,
  RemoveRowButton,
  SourceLegend,
  SuggestionChips,
} from './form-kit';

/** Tapping frequencies in the usual notation (one day in n). */
const FREQUENCIES = ['d/2', 'd/3', 'd/4', 'd/5', 'd/6', 'd/7'] as const;

type ParcelKey = (typeof PARCEL_FIELDS)[number]['key'];

const digits = (value: string) => value.replace(/\D/g, '');
/** Hectares keep one decimal comma, the French notation used on the paper form. */
const hectares = (value: string) => value.replace('.', ',').replace(/[^\d,]/g, '').replace(/(,.*),/g, '$1');
const year = (value: string) => digits(value).slice(0, 4);

/** How each column is typed: keyboard, cleaning and hint. */
const INPUT: Record<Exclude<ParcelKey, 'tappingFrequency'>, {
  keyboardType?: KeyboardTypeOptions;
  clean?: (value: string) => string;
  placeholder: string;
  autoCapitalize?: 'none' | 'characters';
}> = {
  creationYear: { keyboardType: 'number-pad', clean: year, placeholder: '2015' },
  areaHa: { keyboardType: 'decimal-pad', clean: hectares, placeholder: '3,5' },
  layout: { placeholder: '7 × 3 m', autoCapitalize: 'none' },
  density: { keyboardType: 'number-pad', clean: digits, placeholder: '476' },
  clone: { placeholder: 'GT 1', autoCapitalize: 'characters' },
  tappingStartYear: { keyboardType: 'number-pad', clean: year, placeholder: '2022' },
  openingTappedTrees: { keyboardType: 'number-pad', clean: digits, placeholder: '0' },
  aliveTrees: { keyboardType: 'number-pad', clean: digits, placeholder: '0' },
  totalTappedTrees: { keyboardType: 'number-pad', clean: digits, placeholder: '0' },
};

const formatNumber = (value: number) =>
  Number.isInteger(value) ? String(value) : value.toFixed(2).replace('.', ',');

type PhysicalBlockProps = {
  parcels: readonly Parcel[];
  onChangeParcel: (parcelId: string, patch: Partial<Parcel>) => void;
  onAddParcel: () => void;
  onRemoveParcel: (parcelId: string) => void;
  readOnly: boolean;
};

export function PhysicalBlock({ parcels, onChangeParcel, onAddParcel, onRemoveParcel, readOnly }: PhysicalBlockProps) {
  const totals = parcelTotals(parcels);
  // A report keeps at least one row: the last parcel cannot be removed.
  const canRemove = !readOnly && parcels.length > 1;

  return (
    <View style={styles.block}>
      <SourceLegend sources={['auto']} />

      {parcels.map((parcel) => (
        <FormSection
          key={parcel.id}
          title={parcel.label}
          hint={parcelHint(parcel)}
          action={
            canRemove ? (
              <RemoveRowButton
                accessibilityLabel={`Supprimer la ${parcel.label.toLowerCase()}`}
                onPress={() => onRemoveParcel(parcel.id)}
              />
            ) : null
          }>
          <FieldGrid columns={3}>
            {PARCEL_FIELDS.map((field) => {
              if (field.key === 'tappingFrequency') {
                return (
                  <View key={field.key} style={styles.frequency}>
                    <TextField
                      label={field.label}
                      value={parcel.tappingFrequency}
                      onChangeText={(tappingFrequency) => onChangeParcel(parcel.id, { tappingFrequency })}
                      editable={!readOnly}
                      autoCapitalize="none"
                      placeholder="d/4"
                    />
                    <SuggestionChips
                      options={FREQUENCIES}
                      value={parcel.tappingFrequency}
                      onPick={(tappingFrequency) => onChangeParcel(parcel.id, { tappingFrequency })}
                      disabled={readOnly}
                    />
                  </View>
                );
              }
              const input = INPUT[field.key];
              return (
                <TextField
                  key={field.key}
                  label={field.label}
                  value={parcel[field.key]}
                  onChangeText={(value) => onChangeParcel(parcel.id, { [field.key]: input.clean ? input.clean(value) : value })}
                  editable={!readOnly}
                  keyboardType={input.keyboardType}
                  autoCapitalize={input.autoCapitalize}
                  placeholder={input.placeholder}
                />
              );
            })}
          </FieldGrid>
        </FormSection>
      ))}

      {!readOnly && <AddRowButton label="Ajouter une parcelle" onPress={onAddParcel} />}

      <FormSection title="Total" hint={`${parcels.length} parcelle${parcels.length > 1 ? 's' : ''}`}>
        <ReadOnlyGrid
          columns={2}
          items={[
            { label: 'Superficie (ha)', value: formatNumber(totals.areaHa), source: 'auto' },
            { label: 'Arbres vivants', value: formatNumber(totals.aliveTrees), source: 'auto' },
            { label: 'Arbres saignés à l’ouverture', value: formatNumber(totals.openingTappedTrees), source: 'auto' },
            { label: 'Total arbres saignés', value: formatNumber(totals.totalTappedTrees), source: 'auto' },
          ]}
        />
      </FormSection>
    </View>
  );
}

/** Clone and area once known, so a collapsed list of parcels stays tellable apart. */
function parcelHint(parcel: Parcel) {
  const parts = [parcel.clone && `Clone ${parcel.clone}`, parcel.areaHa && `${parcel.areaHa} ha`].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : undefined;
}

const styles = StyleSheet.create({
  block: { gap: Spacing.three },
  frequency: { gap: Spacing.two },
});
