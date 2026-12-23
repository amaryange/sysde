import { StyleSheet, View } from 'react-native';

import { DateField } from '@/components/date-field';
import { SignatureField } from '@/components/signature-field';
import { TextField } from '@/components/text-field';
import { Spacing } from '@/constants/theme';
import type { ReportClosing, Signature } from '@/data/visit-report';

import { ChoiceGroup, FieldGrid, FormSection, ReadOnlyGrid, SourceLegend, SuggestionChips, YES_NO } from './form-kit';

const QUALITIES = ['Planteur', 'Représentant', 'Gérant', 'Membre de la famille'] as const;
const RECEPTION_PLACES = ['Domicile du planteur', 'Plantation', 'Bureau du secteur'] as const;

type ClosingBlockProps = {
  closing: ReportClosing;
  onChange: (patch: Partial<ReportClosing>) => void;
  /** The whole block, while the report is a draft. */
  readOnly: boolean;
  /** The visa stays open after submission, until the controller has signed. */
  visaEditable: boolean;
  onSignVisa: (signature: Signature | null) => void;
};

export function ClosingBlock({ closing, onChange, readOnly, visaEditable, onSignVisa }: ClosingBlockProps) {
  const { reporter, planter, visa } = closing;
  const setReporter = (patch: Partial<ReportClosing['reporter']>) => onChange({ reporter: { ...reporter, ...patch } });
  const setPlanter = (patch: Partial<ReportClosing['planter']>) => onChange({ planter: { ...planter, ...patch } });

  return (
    <View style={styles.block}>
      <SourceLegend />

      <FormSection title="Le rapporteur" hint="Agent connecté">
        <ReadOnlyGrid
          columns={2}
          items={[
            { label: 'Nom', value: reporter.name, source: 'prefilled' },
            { label: 'Fonction', value: reporter.role, source: 'prefilled' },
          ]}
        />
        <TextField
          label="Contact"
          value={reporter.contact}
          onChangeText={(contact) => setReporter({ contact })}
          editable={!readOnly}
          autoCapitalize="none"
        />
        <SignatureField
          label="Signature du rapporteur"
          signer={reporter.name}
          value={reporter.signature}
          onChange={(signature) => setReporter({ signature })}
          disabled={readOnly}
        />
      </FormSection>

      <FormSection title="Planteur / Représentant">
        <FieldGrid>
          <TextField
            label="Nom"
            value={planter.name}
            onChangeText={(name) => setPlanter({ name })}
            editable={!readOnly}
            autoCapitalize="characters"
          />
          <TextField
            label="Contact"
            value={planter.contact}
            onChangeText={(contact) => setPlanter({ contact })}
            editable={!readOnly}
            keyboardType="phone-pad"
          />
        </FieldGrid>
        <View style={styles.withChips}>
          <TextField
            label="Qualité"
            value={planter.quality}
            onChangeText={(quality) => setPlanter({ quality })}
            editable={!readOnly}
          />
          <SuggestionChips options={QUALITIES} value={planter.quality} onPick={(quality) => setPlanter({ quality })} disabled={readOnly} />
        </View>
        <SignatureField
          label="Date et signature du planteur"
          signer={planter.name ? `${planter.name} · ${planter.quality}` : undefined}
          value={planter.signature}
          onChange={(signature) => setPlanter({ signature })}
          disabled={readOnly}
        />
      </FormSection>

      <FormSection title="Présences">
        <FieldGrid>
          <ChoiceGroup
            label="Présence du planteur"
            options={YES_NO}
            value={closing.planterPresent}
            onChange={(planterPresent) => onChange({ planterPresent })}
            disabled={readOnly}
          />
          <ChoiceGroup
            label="Présence du saigneur"
            options={YES_NO}
            value={closing.tapperPresent}
            onChange={(tapperPresent) => onChange({ tapperPresent })}
            disabled={readOnly}
          />
        </FieldGrid>
      </FormSection>

      <FormSection title="Suite de la visite">
        <FieldGrid>
          <DateField
            label="Date de la prochaine visite"
            value={closing.nextVisitDate}
            onChange={(nextVisitDate) => onChange({ nextVisitDate })}
            disabled={readOnly}
          />
          <View style={styles.withChips}>
            <TextField
              label="Lieu de réception du rapport"
              value={closing.receptionPlace}
              onChangeText={(receptionPlace) => onChange({ receptionPlace })}
              editable={!readOnly}
            />
            <SuggestionChips
              options={RECEPTION_PLACES}
              value={closing.receptionPlace}
              onPick={(receptionPlace) => onChange({ receptionPlace })}
              disabled={readOnly}
            />
          </View>
        </FieldGrid>
        <ReadOnlyGrid
          columns={2}
          items={[{ label: 'Heure de fin de visite', value: closing.endTime ?? 'Enregistrée à l’envoi', source: 'auto' }]}
        />
      </FormSection>

      <FormSection
        title="Visa du contrôleur"
        hint={
          visa.signature
            ? undefined
            : 'Le contrôleur signe sur cet appareil, pendant la visite ou après l’envoi du rapport.'
        }>
        <TextField
          label="Nom du contrôleur"
          value={visa.name}
          onChangeText={(name) => onChange({ visa: { ...visa, name } })}
          editable={visaEditable && !visa.signature}
          autoCapitalize="characters"
        />
        <SignatureField
          label="Visa du contrôleur"
          signer={visa.name || undefined}
          value={visa.signature}
          onChange={onSignVisa}
          // A visa without a name cannot be traced back to anyone.
          disabled={!visaEditable || visa.name.trim().length === 0}
          disabledHint={visaEditable ? 'Saisissez d’abord le nom du contrôleur' : undefined}
        />
      </FormSection>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: Spacing.three },
  withChips: { gap: Spacing.two },
});
