import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { DateField } from '@/components/date-field';
import { LinearProgressBar } from '@/components/linear-progress-bar';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import {
  CONSTAT_GROUPS,
  CRITERIA_COUNT,
  type ConstatGroup,
  type Rating,
  type ReportConstats,
} from '@/data/visit-report';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';

import { ChoiceGroup, FieldGrid, type ChoiceOption } from './form-kit';

const RATING_OPTIONS: readonly ChoiceOption<Rating>[] = [
  { value: 'good', label: 'Bon', tone: 'positive' },
  { value: 'bad', label: 'Mauvais', tone: 'negative' },
  { value: 'na', label: 'N/A', tone: 'neutral' },
];

type ConstatsBlockProps = {
  constats: ReportConstats;
  onRate: (criterionIds: readonly string[], rating: Rating) => void;
  onChange: (patch: Partial<Omit<ReportConstats, 'ratings'>>) => void;
  readOnly: boolean;
};

function groupCounts(group: ConstatGroup, ratings: ReportConstats['ratings']) {
  let rated = 0;
  let bad = 0;
  for (const criterion of group.criteria) {
    const rating = ratings[criterion.id];
    if (rating) rated += 1;
    if (rating === 'bad') bad += 1;
  }
  return { rated, bad, total: group.criteria.length };
}

function GroupExtras({ group, constats, onChange, readOnly }: { group: ConstatGroup } & Omit<ConstatsBlockProps, 'onRate'>) {
  if (group.id === 'preparation') {
    return (
      <DateField
        label="Date de début de saignée"
        value={constats.tappingStartDate}
        onChange={(tappingStartDate) => onChange({ tappingStartDate })}
        disabled={readOnly}
        placeholder="Non renseignée"
      />
    );
  }
  if (group.id === 'qualite') {
    const { passMark } = constats;
    const setMark = (patch: Partial<typeof passMark>) => onChange({ passMark: { ...passMark, ...patch } });
    const digits = (value: string) => value.replace(/\D/g, '');
    return (
      <View style={styles.extras}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Marquage passage
        </ThemedText>
        <FieldGrid columns={3}>
          <TextField label="Ligne n°" value={passMark.line} onChangeText={(line) => setMark({ line: digits(line) })} editable={!readOnly} keyboardType="number-pad" />
          <TextField label="Arbre A… (du)" value={passMark.treeFrom} onChangeText={(treeFrom) => setMark({ treeFrom: digits(treeFrom) })} editable={!readOnly} keyboardType="number-pad" />
          <TextField label="(au)" value={passMark.treeTo} onChangeText={(treeTo) => setMark({ treeTo: digits(treeTo) })} editable={!readOnly} keyboardType="number-pad" />
        </FieldGrid>
      </View>
    );
  }
  return null;
}

export function ConstatsBlock({ constats, onRate, onChange, readOnly }: ConstatsBlockProps) {
  const theme = useTheme();
  const isTablet = useIsTablet();
  const { ratings } = constats;

  // Opens on the first group still to rate, or every group when reading.
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => {
    if (readOnly) return new Set(CONSTAT_GROUPS.map((group) => group.id));
    const firstOpen = CONSTAT_GROUPS.find((group) => {
      const { rated, total } = groupCounts(group, ratings);
      return rated < total;
    });
    return new Set(firstOpen ? [firstOpen.id] : []);
  });

  const toggle = (groupId: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });

  const ratedTotal = Object.keys(ratings).length;
  const badTotal = Object.values(ratings).filter((rating) => rating === 'bad').length;

  return (
    <View style={styles.block}>
      <View style={styles.summary}>
        <View style={styles.summaryHeading}>
          <ThemedText type="smallBold">
            {ratedTotal}/{CRITERIA_COUNT} critères appréciés
          </ThemedText>
          {badTotal > 0 && (
            <ThemedText type="smallBold" style={{ color: theme.statusPending }}>
              {badTotal} mauvais
            </ThemedText>
          )}
        </View>
        <LinearProgressBar
          progress={Math.round((ratedTotal / CRITERIA_COUNT) * 100)}
          color={theme.primary}
          trackColor={theme.backgroundSelected}
          height={6}
        />
        <ThemedText type="small" themeColor="textSecondary">
          Appréciation : Bon (B), Mauvais (M) ou non applicable (N/A). Chaque critère mauvais crée une ligne de
          recommandation.
        </ThemedText>
      </View>

      {CONSTAT_GROUPS.map((group) => {
        const { rated, bad, total } = groupCounts(group, ratings);
        const isOpen = expanded.has(group.id);
        const isComplete = rated === total;
        return (
          <View key={group.id} style={[styles.group, { backgroundColor: theme.backgroundElement }]}>
            <Pressable
              onPress={() => toggle(group.id)}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              accessibilityLabel={`${group.label}, ${rated} sur ${total} appréciés${bad ? `, ${bad} mauvais` : ''}`}
              style={({ pressed }) => [styles.groupHeader, pressed && styles.pressed]}>
              <View style={[styles.groupIcon, { backgroundColor: isComplete ? `${theme.primary}1F` : theme.background }]}>
                <SymbolView
                  name={
                    isComplete
                      ? { ios: 'checkmark', android: 'check' }
                      : { ios: 'list.bullet', android: 'checklist' }
                  }
                  size={16}
                  tintColor={isComplete ? theme.primary : theme.textSecondary}
                />
              </View>
              <View style={styles.groupCopy}>
                <ThemedText type="smallBold" style={[styles.groupTitle, isTablet && styles.groupTitleTablet]}>
                  {group.label}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {rated}/{total}
                  {bad > 0 ? ` · ${bad} mauvais` : ''}
                </ThemedText>
              </View>
              <SymbolView
                name={isOpen ? { ios: 'chevron.up', android: 'expand_less' } : { ios: 'chevron.down', android: 'expand_more' }}
                size={18}
                tintColor={theme.textSecondary}
              />
            </Pressable>

            {isOpen && (
              <View style={styles.groupBody}>
                {!readOnly && (
                  <Pressable
                    onPress={() => onRate(group.criteria.map((criterion) => criterion.id), 'na')}
                    hitSlop={6}
                    accessibilityRole="button"
                    accessibilityLabel={`Marquer tout le groupe ${group.label} non applicable`}
                    style={({ pressed }) => [styles.allNa, pressed && styles.pressed]}>
                    <ThemedText type="smallBold" themeColor="textSecondary">
                      Groupe non applicable
                    </ThemedText>
                  </Pressable>
                )}

                {group.criteria.map((criterion) => (
                  <View
                    key={criterion.id}
                    style={[styles.criterion, isTablet && styles.criterionTablet, { backgroundColor: theme.background }]}>
                    <ThemedText type="smallBold" style={[styles.criterionLabel, isTablet && styles.criterionLabelTablet]}>
                      {criterion.label}
                    </ThemedText>
                    <View style={isTablet ? styles.criterionChoicesTablet : undefined}>
                      <ChoiceGroup
                        options={RATING_OPTIONS}
                        value={ratings[criterion.id]}
                        onChange={(rating) => onRate([criterion.id], rating)}
                        disabled={readOnly}
                        compact
                      />
                    </View>
                  </View>
                ))}

                <GroupExtras group={group} constats={constats} onChange={onChange} readOnly={readOnly} />
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: Spacing.three },
  summary: { gap: Spacing.two },
  summaryHeading: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.two },
  group: { borderRadius: 24, overflow: 'hidden' },
  groupHeader: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three },
  groupIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  groupCopy: { flex: 1, minWidth: 0 },
  groupTitle: { fontSize: 16, lineHeight: 22 },
  groupTitleTablet: { fontSize: 18, lineHeight: 25 },
  groupBody: { gap: Spacing.two, paddingHorizontal: Spacing.three, paddingBottom: Spacing.three },
  allNa: { alignSelf: 'flex-end', minHeight: 36, justifyContent: 'center', paddingHorizontal: Spacing.one },
  criterion: { gap: Spacing.two, borderRadius: 16, padding: Spacing.three },
  criterionTablet: { flexDirection: 'row', alignItems: 'center', gap: Spacing.four },
  criterionLabel: { fontSize: 15, lineHeight: 21 },
  criterionLabelTablet: { flex: 1, fontSize: 17, lineHeight: 24 },
  criterionChoicesTablet: { width: 380 },
  extras: { gap: Spacing.two, paddingTop: Spacing.two },
  pressed: { opacity: 0.72 },
});
