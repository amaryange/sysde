import { useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppHeader } from '@/components/app-header';
import { PlantationBanner } from '@/components/plantation-banner';
import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import {
  clearStagedWrittenControlAnswers,
  findWrittenControlParticipant,
  getStagedWrittenControlAnswers,
  getWrittenControlAnswers,
  saveWrittenControlAnswers,
  WRITTEN_CONTROL_CRITERIA,
  type WrittenControlResult,
} from '@/data/written-control-participants';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';
import { riseIn } from '@/lib/motion';

function AnswerPill({
  result,
  goodLabel,
  badLabel,
}: {
  result: WrittenControlResult;
  goodLabel: string;
  badLabel: string;
}) {
  const theme = useTheme();
  const isGood = result === 'good';
  const color = isGood ? theme.primary : theme.statusPending;

  return (
    <View style={[styles.answerPill, { backgroundColor: `${color}1F` }]}>
      <SymbolView
        name={
          isGood
            ? { ios: 'checkmark', android: 'check' }
            : { ios: 'xmark', android: 'close' }
        }
        size={12}
        tintColor={color}
      />
      <ThemedText type="smallBold" numberOfLines={1} style={[styles.answerText, { color }]}>
        {isGood ? goodLabel : badLabel}
      </ThemedText>
    </View>
  );
}

export default function WrittenControlRecapScreen() {
  const router = useRouter();
  const theme = useTheme();
  const isTablet = useIsTablet();
  const params = useLocalSearchParams<{
    participant?: string;
    plantation?: string;
    section?: string;
  }>();
  const participant = findWrittenControlParticipant(params.participant);
  const answers = params.participant
    ? (getStagedWrittenControlAnswers(params.participant) ??
      getWrittenControlAnswers(params.participant))
    : undefined;
  const appreciation = answers?.appreciation;
  const appreciationColor =
    appreciation === 'good' ? theme.primary : theme.statusPending;

  function validateControl() {
    if (!participant || !answers) return;

    Alert.alert(
      'Valider le contrôle',
      `Les réponses de ${participant.name} seront enregistrées définitivement.`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Valider',
          onPress: () => {
            saveWrittenControlAnswers(participant.id, answers);
            clearStagedWrittenControlAnswers(participant.id);
            router.dismiss(2);
          },
        },
      ],
    );
  }

  return (
    <ThemedView style={styles.root}>
      <AppHeader />

      <PlantationBanner
        eyebrow="RÉCAPITULATIF"
        title={participant?.name ?? 'Participant'}
        hint={`${participant?.role ?? 'Rôle non renseigné'} · ${participant?.reference ?? 'Référence inconnue'}`}
        onBack={() => router.back()}
        scene="releve"
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          isTablet && styles.contentTablet,
          { paddingBottom: BottomTabInset + Spacing.four },
        ]}
        showsVerticalScrollIndicator={false}>
        <Animated.View entering={riseIn(60)}>
          <View style={styles.heading}>
            <ThemedText style={styles.title}>Notes enregistrées</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Vérifiez les réponses avant de valider le contrôle.
            </ThemedText>
          </View>
        </Animated.View>

        <View style={[styles.answersCard, { backgroundColor: theme.backgroundElement }]}>
          {WRITTEN_CONTROL_CRITERIA.map((criterion, index) => {
            const answer = answers?.[criterion.id];

            return (
              <Animated.View
                key={criterion.id}
                entering={riseIn(120 + index * 35)}
                style={[
                  styles.answerRow,
                  index < WRITTEN_CONTROL_CRITERIA.length - 1 && {
                    borderBottomColor: theme.backgroundSelected,
                    borderBottomWidth: StyleSheet.hairlineWidth,
                  },
                ]}>
                <ThemedText type="smallBold" style={styles.answerLabel}>
                  {criterion.label}
                </ThemedText>
                {answer && (
                  <AnswerPill
                    result={answer}
                    goodLabel={criterion.goodLabel ?? 'Bon'}
                    badLabel={criterion.badLabel ?? 'Mauvais'}
                  />
                )}
              </Animated.View>
            );
          })}
        </View>

        {appreciation && (
          <Animated.View
            entering={riseIn(350)}
            style={[
              styles.appreciation,
              {
                backgroundColor: `${appreciationColor}1F`,
                borderColor: `${appreciationColor}4D`,
              },
            ]}>
            <ThemedText type="small" themeColor="textSecondary">
              APPRÉCIATION FINALE
            </ThemedText>
            <ThemedText style={[styles.appreciationValue, { color: appreciationColor }]}>
              {appreciation === 'good' ? 'Admis' : 'Non admis'}
            </ThemedText>
          </Animated.View>
        )}

        <View style={styles.actions}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.editButton,
              { borderColor: theme.backgroundSelected },
              pressed && styles.pressed,
            ]}>
            <SymbolView
              name={{ ios: 'pencil', android: 'edit' }}
              size={18}
              tintColor={theme.primary}
            />
            <ThemedText type="smallBold" style={{ color: theme.primary }}>
              Modifier
            </ThemedText>
          </Pressable>
          <PrimaryButton
            label="Valider le contrôle"
            onPress={validateControl}
            disabled={!participant || !answers}
          />
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flex: 1 },
  content: {
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
  },
  contentTablet: { maxWidth: 760 },
  heading: { gap: Spacing.one },
  title: { fontSize: 21, lineHeight: 28, fontWeight: '800' },
  answersCard: { overflow: 'hidden', borderRadius: 22, paddingHorizontal: Spacing.three },
  answerRow: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  answerLabel: { flex: 1 },
  answerPill: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  answerText: { fontSize: 11, lineHeight: 15 },
  appreciation: {
    alignItems: 'center',
    gap: Spacing.one,
    borderWidth: 1,
    borderRadius: 20,
    padding: Spacing.three,
  },
  appreciationValue: { fontSize: 24, lineHeight: 30, fontWeight: '800' },
  actions: { gap: Spacing.two },
  editButton: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    borderWidth: 1.5,
    borderRadius: 15,
  },
  pressed: { opacity: 0.72 },
});
