import { StyleSheet, View } from 'react-native';

import { DateField } from '@/components/date-field';
import { TextField } from '@/components/text-field';
import { Spacing } from '@/constants/theme';
import type { ScheduledVisit, VisitProgramme } from '@/data/visit-report';

import { AddRowButton, FieldGrid, FormSection, RemoveRowButton } from './form-kit';

type ProgrammeBlockProps = {
  programme: VisitProgramme;
  onChange: (patch: Partial<VisitProgramme>) => void;
  onAddVisit: () => void;
  onRemoveVisit: (visitId: string) => void;
  readOnly: boolean;
};

/** Section II of the paper form: the visit schedule and the tapper need, all typed by the agent. */
export function ProgrammeBlock({ programme, onChange, onAddVisit, onRemoveVisit, readOnly }: ProgrammeBlockProps) {
  // The schedule keeps at least one row: the last visit cannot be removed.
  const canRemove = !readOnly && programme.visits.length > 1;

  const changeVisit = (visitId: string, patch: Partial<ScheduledVisit>) =>
    onChange({ visits: programme.visits.map((visit) => (visit.id === visitId ? { ...visit, ...patch } : visit)) });

  return (
    <View style={styles.block}>
      {programme.visits.map((visit) => (
        <FormSection
          key={visit.id}
          title={`Visite ${visit.number}`}
          action={
            canRemove ? (
              <RemoveRowButton
                accessibilityLabel={`Supprimer la visite ${visit.number}`}
                onPress={() => onRemoveVisit(visit.id)}
              />
            ) : null
          }>
          <FieldGrid>
            <DateField
              label="Date visite prévue"
              value={visit.plannedDate}
              onChange={(plannedDate) => changeVisit(visit.id, { plannedDate })}
              disabled={readOnly}
            />
            <DateField
              label="Date visite réalisée"
              value={visit.doneDate}
              onChange={(doneDate) => changeVisit(visit.id, { doneDate })}
              disabled={readOnly}
              placeholder="Pas encore réalisée"
              clearable
            />
          </FieldGrid>
        </FormSection>
      ))}

      {!readOnly && <AddRowButton label="Ajouter une visite" onPress={onAddVisit} />}

      <FormSection title="Besoin en saigneurs" hint="Nombre de saigneurs supplémentaires nécessaires.">
        <TextField
          label="Saigneurs à recruter"
          value={programme.tapperNeed}
          onChangeText={(tapperNeed) => onChange({ tapperNeed: tapperNeed.replace(/\D/g, '') })}
          editable={!readOnly}
          keyboardType="number-pad"
          placeholder="0"
        />
      </FormSection>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: Spacing.three },
});
