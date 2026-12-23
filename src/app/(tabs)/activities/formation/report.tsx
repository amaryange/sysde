import { useLocalSearchParams } from 'expo-router';

import { TrainingPage } from '@/components/training-page';
import { trainingBannerImage } from '@/constants/illustrations';
import { findTrainingSession, trainingKindLabel } from '@/data/training';

export default function TrainingReportScreen() {
  const { session: sessionParam } = useLocalSearchParams<{ session?: string }>();
  const session = findTrainingSession(sessionParam);

  return (
    <TrainingPage eyebrow={session ? trainingKindLabel(session.kind).toUpperCase() : 'FORMATION À LA SAIGNÉE'} title="Rapport" hint={session?.name} image={trainingBannerImage(session?.kind)}>
      {null}
    </TrainingPage>
  );
}
