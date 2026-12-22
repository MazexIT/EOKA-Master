import { useI18n } from '@/i18n';
import { sortTotals } from '@/lib/crafting';
import { changeCount, explosives, planRaid, type RaidEntry, type RaidPlan } from '@/lib/raid';
import { Choice } from '@/ui/Choice';
import { ItemIcon } from '@/ui/ItemIcon';
import { ItemSlots } from '@/ui/ItemSlots';
import { BigTotal, ResultPart } from '@/ui/PickerPage';
import { Stepper } from '@/ui/Stepper';
import { useItemNames } from '@/ui/useItemNames';
import styles from './Raid.module.css';
import { useTargetName } from './useTargetName';

interface RaidResultProps {
  plan: RaidPlan;
  onChange: (next: (entries: RaidEntry[]) => RaidEntry[]) => void;
}

export function RaidResult({ plan, onChange }: RaidResultProps) {
  const { t, number } = useI18n();
  const { shortName } = useItemNames();
  const nameOf = useTargetName();
  const entries = plan.lines.map((line) => line.entry);

  if (entries.length === 0) return <p className="muted">{t('raid_empty')}</p>;

  const same = (using: string | null) => entries.every((entry) => entry.using === using);
  const everywhere = (using: string | null) => entries.map((entry) => ({ ...entry, using }));

  return (
    <>
      <BigTotal value={number(plan.sulfur)} label={t('raid_sulfur')} />

      <ResultPart title={t('raid_everywhere')}>
        <div className={styles.modes}>
          <Choice
            chosen={same(null)}
            onChoose={() => {
              onChange(() => everywhere(null));
            }}
          >
            <b>{t('raid_cheapest')}</b>
            <small>{number(planRaid(everywhere(null)).sulfur)}</small>
          </Choice>
          {explosives.map(({ id }) => (
            <Choice
              key={id}
              icon={{ id, name: shortName(id) }}
              chosen={same(id)}
              onChoose={() => {
                onChange(() => everywhere(id));
              }}
            >
              <small>{number(planRaid(everywhere(id)).sulfur)}</small>
            </Choice>
          ))}
        </div>
      </ResultPart>

      <ul className={styles.lines}>
        {plan.lines.map(({ entry, options, chosen }) => (
          <li key={entry.id}>
            <div className={styles.line}>
              <ItemIcon id={entry.id} size="small" />
              <span className={styles.name}>{nameOf(entry.id)}</span>
              <Stepper
                count={entry.count}
                name={nameOf(entry.id)}
                onStep={(by) => {
                  onChange((now) => changeCount(now, entry.id, by));
                }}
              />
            </div>
            <div className={styles.options} role="group" aria-label={nameOf(entry.id)}>
              {options.map((option) => (
                <Choice
                  key={option.explosive.id}
                  icon={{ id: option.explosive.id, name: shortName(option.explosive.id) }}
                  chosen={option === chosen}
                  onChoose={() => {
                    onChange((now) =>
                      now.map((one) => (one.id === entry.id ? { ...one, using: option.explosive.id } : one)),
                    );
                  }}
                >
                  <b>×{number(option.count)}</b>
                  <small>{number(option.sulfur)}</small>
                </Choice>
              ))}
            </div>
          </li>
        ))}
      </ul>

      <ResultPart title={t('raid_carry')}>
        <ItemSlots entries={plan.carry.map(([id, count]) => ({ id, amount: number(count) }))} />
      </ResultPart>
      <ResultPart title={t('raid_farm')}>
        <ItemSlots
          entries={sortTotals(plan.raw).map(([id, amount]) => ({
            id,
            amount: number(Math.ceil(amount - 1e-9)),
          }))}
        />
      </ResultPart>
      <p className="muted small-text">{t('raid_note')}</p>
    </>
  );
}
