import { FilterStrip, type FilterOption } from '@/components/filter-strip';
import { useTheme } from '@/hooks/use-theme';

export type VergerStatusTab = 'pending' | 'located';

type VergerStatusTabsProps = {
  value: VergerStatusTab;
  pendingCount: number;
  locatedCount: number;
  onChange: (value: VergerStatusTab) => void;
};

export function VergerStatusTabs({
  value,
  pendingCount,
  locatedCount,
  onChange,
}: VergerStatusTabsProps) {
  const theme = useTheme();
  const options: readonly FilterOption<VergerStatusTab>[] = [
    {
      key: 'pending',
      label: `À géolocaliser · ${pendingCount}`,
      icon: { ios: 'location.slash.fill', android: 'wrong_location' },
    },
    {
      key: 'located',
      label: `Géolocalisés · ${locatedCount}`,
      icon: { ios: 'location.fill', android: 'location_on' },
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
