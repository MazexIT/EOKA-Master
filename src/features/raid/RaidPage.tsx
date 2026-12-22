import { useRef } from 'react';
import { useI18n } from '@/i18n';
import { changeCount, planRaid, raidStore, TARGET_GROUPS, targets } from '@/lib/raid';
import { useStore } from '@/lib/useStore';
import { ItemIcon } from '@/ui/ItemIcon';
import styles from './Raid.module.css';
import { RaidResult } from './RaidResult';
import { useTargetName } from './useTargetName';

export function RaidPage() {
  const { t, number } = useI18n();
  const nameOf = useTargetName();
  const [entries, setEntries] = useStore(raidStore);
  const result = useRef<HTMLElement>(null);
  const plan = planRaid(entries);
  const countOf = (id: string) => entries.find((entry) => entry.id === id)?.count ?? 0;

  return (
    <div className={styles.page}>
      <div className={styles.picker}>
        <header className={styles.title}>
          <h1>{t('raid_title')}</h1>
          {entries.length > 0 && (
            <button
              type="button"
              className={styles.quiet}
              onClick={() => {
                setEntries([]);
              }}
            >
              {t('raid_clear')}
            </button>
          )}
        </header>
        {TARGET_GROUPS.map((group) => (
          <section key={group} className={styles.group}>
            <h2>{t(`raid_${group}`)}</h2>
            <ul className={styles.tiles}>
              {targets
                .filter((target) => target.group === group)
                .map(({ id }) => {
                  const count = countOf(id);
                  return (
                    <li key={id} className={count ? styles.picked : undefined}>
                      <button
                        type="button"
                        className={styles.tile}
                        onClick={() => {
                          setEntries((now) => changeCount(now, id, 1));
                        }}
                      >
                        <ItemIcon id={id} size="medium" />
                        <span>{nameOf(id)}</span>
                        {/* a new key restarts the small pop each time the number changes */}
                        {count > 0 && (
                          <b key={count} className={styles.count}>
                            ×{number(count)}
                          </b>
                        )}
                      </button>
                      {count > 0 && (
                        <button
                          type="button"
                          className={styles.minus}
                          aria-label={t('raid_less', { name: nameOf(id) })}
                          onClick={() => {
                            setEntries((now) => changeCount(now, id, -1));
                          }}
                        >
                          −
                        </button>
                      )}
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}
        {/* On a phone the result is below the list, so the total follows the thumb. */}
        {plan.lines.length > 0 && (
          <button
            type="button"
            className={styles.follow}
            onClick={() => result.current?.scrollIntoView({ block: 'start' })}
          >
            <span>
              <b>{number(plan.sulfur)}</b> {t('raid_sulfur_short')}
            </span>
            <span>{t('raid_details')} ↓</span>
          </button>
        )}
      </div>
      <RaidResult ref={result} plan={plan} onChange={setEntries} />
    </div>
  );
}
