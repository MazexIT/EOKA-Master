import type { Ref } from 'react';
import { ItemSlots } from '@/features/items/ItemSlots';
import { useItemNames } from '@/features/items/useItemNames';
import { useI18n } from '@/i18n';
import { sortTotals } from '@/lib/crafting';
import { changeCount, explosives, planRaid, type RaidEntry, type RaidPlan } from '@/lib/raid';
import { ItemIcon } from '@/ui/ItemIcon';
import styles from './Raid.module.css';
import { useTargetName } from './useTargetName';

interface RaidResultProps {
  ref: Ref<HTMLElement>;
  plan: RaidPlan;
  onChange: (next: (entries: RaidEntry[]) => RaidEntry[]) => void;
}

export function RaidResult({ ref, plan, onChange }: RaidResultProps) {
  const { t, number } = useI18n();
  const { shortName } = useItemNames();
  const nameOf = useTargetName();
  const entries = plan.lines.map((line) => line.entry);

  if (entries.length === 0) {
    return (
      <section ref={ref} className={styles.result}>
        <p className="muted">{t('raid_empty')}</p>
      </section>
    );
  }

  const same = (using: string | null) => entries.every((entry) => entry.using === using);
  const everywhere = (using: string | null) => entries.map((entry) => ({ ...entry, using }));

  return (
    <section ref={ref} className={styles.result}>
      <p className={styles.total} role="status">
        <b>{number(plan.sulfur)}</b> {t('raid_sulfur')}
      </p>

      <div className={styles.part}>
        <h2>{t('raid_everywhere')}</h2>
        <div className={styles.modes}>
          <button
            type="button"
            className={styles.option}
            aria-pressed={same(null)}
            onClick={() => {
              onChange(() => everywhere(null));
            }}
          >
            <b>{t('raid_cheapest')}</b>
            <small>{number(planRaid(everywhere(null)).sulfur)}</small>
          </button>
          {explosives.map(({ id }) => (
            <button
              key={id}
              type="button"
              className={styles.option}
              title={shortName(id)}
              aria-pressed={same(id)}
              onClick={() => {
                onChange(() => everywhere(id));
              }}
            >
              <ItemIcon id={id} size="small" />
              <span className="sr-only">{shortName(id)} </span>
              <small>{number(planRaid(everywhere(id)).sulfur)}</small>
            </button>
          ))}
        </div>
      </div>

      <ul className={styles.lines}>
        {plan.lines.map(({ entry, options, chosen }) => (
          <li key={entry.id}>
            <div className={styles.line}>
              <ItemIcon id={entry.id} size="small" />
              <span className={styles.name}>{nameOf(entry.id)}</span>
              <button
                type="button"
                className={styles.step}
                aria-label={t('raid_less', { name: nameOf(entry.id) })}
                onClick={() => {
                  onChange((now) => changeCount(now, entry.id, -1));
                }}
              >
                −
              </button>
              <b>{number(entry.count)}</b>
              <button
                type="button"
                className={styles.step}
                aria-label={t('raid_more', { name: nameOf(entry.id) })}
                onClick={() => {
                  onChange((now) => changeCount(now, entry.id, 1));
                }}
              >
                +
              </button>
            </div>
            <div className={styles.options} role="group" aria-label={nameOf(entry.id)}>
              {options.map((option) => (
                <button
                  key={option.explosive.id}
                  type="button"
                  className={styles.option}
                  title={shortName(option.explosive.id)}
                  aria-pressed={option === chosen}
                  onClick={() => {
                    onChange((now) =>
                      now.map((one) => (one.id === entry.id ? { ...one, using: option.explosive.id } : one)),
                    );
                  }}
                >
                  <ItemIcon id={option.explosive.id} size="small" />
                  <span className="sr-only">{shortName(option.explosive.id)} </span>
                  <b>×{number(option.count)}</b>
                  <small>{number(option.sulfur)}</small>
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>

      <div className={styles.part}>
        <h2>{t('raid_carry')}</h2>
        <ItemSlots entries={plan.carry.map(([id, count]) => ({ id, amount: number(count) }))} />
      </div>
      <div className={styles.part}>
        <h2>{t('raid_farm')}</h2>
        <ItemSlots
          entries={sortTotals(plan.raw).map(([id, amount]) => ({
            id,
            amount: number(Math.ceil(amount - 1e-9)),
          }))}
        />
      </div>
      <p className="muted small-text">{t('raid_note')}</p>
    </section>
  );
}
