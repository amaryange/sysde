import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { ConstatGroup, FreeRecommendation, RecommendationFields } from '@/data/visit-report';
import { useTheme } from '@/hooks/use-theme';

import { AddRowButton, FieldGrid, FormSection, RemoveRowButton, SuggestionChips } from './form-kit';

const RESPONSIBLES = ['Planteur', 'Saigneur', 'Chef / régisseur', 'Moniteur', 'Contrôleur'] as const;
const EMPTY: RecommendationFields = { causes: '', actionPlan: '', responsible: '' };

type BadCriterion = { id: string; label: string; group: ConstatGroup };

type RecommendationsBlockProps = {
  badCriteria: readonly BadCriterion[];
  fromConstats: Readonly<Record<string, RecommendationFields>>;
  free: readonly FreeRecommendation[];
  onChangeFromConstat: (criterionId: string, patch: Partial<RecommendationFields>) => void;
  onChangeFree: (id: string, patch: Partial<FreeRecommendation>) => void;
  onAddFree: () => void;
  onRemoveFree: (id: string) => void;
  readOnly: boolean;
};

function RecommendationFieldsForm({
  fields,
  onChange,
  readOnly,
}: {
  fields: RecommendationFields;
  onChange: (patch: Partial<RecommendationFields>) => void;
  readOnly: boolean;
}) {
  return (
    <>
      <FieldGrid>
        <TextField
          label="Causes"
          value={fields.causes}
          onChangeText={(causes) => onChange({ causes })}
          editable={!readOnly}
          multiline
          placeholder="Pourquoi ce constat ?"
        />
        <TextField
          label="Plan d’action"
          value={fields.actionPlan}
          onChangeText={(actionPlan) => onChange({ actionPlan })}
          editable={!readOnly}
          multiline
          placeholder="Que faut-il faire, et quand ?"
        />
      </FieldGrid>
      <View style={styles.responsible}>
        <TextField
          label="Responsable"
          value={fields.responsible}
          onChangeText={(responsible) => onChange({ responsible })}
          editable={!readOnly}
        />
        <SuggestionChips
          options={RESPONSIBLES}
          value={fields.responsible}
          onPick={(responsible) => onChange({ responsible })}
          disabled={readOnly}
        />
      </View>
    </>
  );
}

export function RecommendationsBlock({
  badCriteria,
  fromConstats,
  free,
  onChangeFromConstat,
  onChangeFree,
  onAddFree,
  onRemoveFree,
  readOnly,
}: RecommendationsBlockProps) {
  const theme = useTheme();
  const isEmpty = badCriteria.length === 0 && free.length === 0;

  return (
    <View style={styles.block}>
      {isEmpty && (
        <View style={[styles.empty, { backgroundColor: theme.backgroundElement }]}>
          <View style={[styles.emptyIcon, { backgroundColor: theme.leafMuted }]}>
            <SymbolView name={{ ios: 'checkmark.seal.fill', android: 'verified' }} size={26} tintColor={theme.primary} />
          </View>
          <ThemedText type="smallBold">Aucun constat mauvais</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
            Les critères notés « Mauvais » dans les constats apparaîtront ici, prêts à être complétés.
          </ThemedText>
        </View>
      )}

      {badCriteria.map((criterion) => (
        <FormSection key={criterion.id} title={criterion.label} hint={`Constat · ${criterion.group.label}`}>
          <RecommendationFieldsForm
            fields={fromConstats[criterion.id] ?? EMPTY}
            onChange={(patch) => onChangeFromConstat(criterion.id, patch)}
            readOnly={readOnly}
          />
        </FormSection>
      ))}

      {free.map((item, index) => (
        <FormSection
          key={item.id}
          title={item.constat || `Recommandation ajoutée ${index + 1}`}
          hint="Constat hors grille"
          action={
            readOnly ? null : (
              <RemoveRowButton accessibilityLabel="Supprimer cette recommandation" onPress={() => onRemoveFree(item.id)} />
            )
          }>
          <TextField
            label="Constat"
            value={item.constat}
            onChangeText={(constat) => onChangeFree(item.id, { constat })}
            editable={!readOnly}
          />
          <RecommendationFieldsForm
            fields={item}
            onChange={(patch) => onChangeFree(item.id, patch)}
            readOnly={readOnly}
          />
        </FormSection>
      ))}

      {!readOnly && <AddRowButton label="Ajouter une recommandation" onPress={onAddFree} />}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: Spacing.three },
  responsible: { gap: Spacing.two },
  empty: { alignItems: 'center', gap: Spacing.two, borderRadius: 24, paddingHorizontal: Spacing.four, paddingVertical: Spacing.five },
  emptyIcon: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  emptyText: { maxWidth: 360, textAlign: 'center' },
});
