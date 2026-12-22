import { useI18n } from '@/i18n';
import { changeCount, planRaid, raidStore, TARGET_GROUPS, targets } from '@/lib/raid';
import { useStore } from '@/lib/useStore';
import { PickerPage } from '@/ui/PickerPage';
import { PickGrid } from '@/ui/PickGrid';
import { RaidResult } from './RaidResult';
import { useTargetName } from './useTargetName';

export function RaidPage() {
  const { t, number } = useI18n();
  const nameOf = useTargetName();
  const [entries, setEntries] = useStore(raidStore);
  const plan = planRaid(entries);
  const countOf = (id: string) => entries.find((entry) => entry.id === id)?.count ?? 0;

  return (
    <PickerPage
      title={t('raid_title')}
      groups={TARGET_GROUPS.map((group) => ({
        name: t(`raid_${group}`),
        content: (
          <PickGrid
            options={targets
              .filter((target) => target.group === group)
              .map(({ id }) => ({ id, name: nameOf(id), count: countOf(id) }))}
            onStep={(id, by) => {
              setEntries((now) => changeCount(now, id, by));
            }}
          />
        ),
      }))}
      onClear={
        entries.length > 0
          ? () => {
              setEntries([]);
            }
          : undefined
      }
      summary={
        plan.lines.length > 0 && (
          <>
            <b>{number(plan.sulfur)}</b> {t('raid_sulfur_short')}
          </>
        )
      }
    >
      <RaidResult plan={plan} onChange={setEntries} />
    </PickerPage>
  );
}
