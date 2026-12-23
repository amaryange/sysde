import { FilterStrip, type FilterOption } from '@/components/filter-strip';
import { useTheme } from '@/hooks/use-theme';

export type VisitStatusTab = 'pending' | 'done';

type VisitStatusTabsProps = {
  value: VisitStatusTab;
  pendingCount: number;
  doneCount: number;
  onChange: (value: VisitStatusTab) => void;
  /** Tab captions, for a list of something other than visits. */
  labels?: { pending: string; done: string };
};

const VISIT_LABELS = { pending: 'À visiter', done: 'Terminées' };

export function VisitStatusTabs({
  value,
  pendingCount,
  doneCount,
  onChange,
  labels = VISIT_LABELS,
}: VisitStatusTabsProps) {
  const theme = useTheme();
  const options: readonly FilterOption<VisitStatusTab>[] = [
    {
      key: 'pending',
      label: `${labels.pending} · ${pendingCount}`,
      icon: { ios: 'clock.fill', android: 'schedule' },
    },
    {
      key: 'done',
      label: `${labels.done} · ${doneCount}`,
      icon: { ios: 'checkmark.circle.fill', android: 'check_circle' },
    },
  ];

  return (
    <FilterStrip
      options={options}
      value={value}
      onChange={onChange}
      indicatorColor={value === 'pending' ? theme.statusLate : theme.primary}
    />
  );
}
