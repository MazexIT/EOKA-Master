import { useRef, type ReactNode } from 'react';
import { useI18n } from '@/i18n';
import styles from './PickerPage.module.css';

interface PickerPageProps {
  title: string;
  groups: { name: string; content: ReactNode }[];
  /** Leave out while nothing is picked. */
  onClear?: () => void;
  /** Short total that follows the thumb on a phone, where the result is below the list. */
  summary?: ReactNode;
  children: ReactNode;
}

/** Things to pick on the left, the result on the right. Raid uses it, and so can every calculator. */
export function PickerPage({ title, groups, onClear, summary, children }: PickerPageProps) {
  const { t } = useI18n();
  const result = useRef<HTMLElement>(null);
  return (
    <div className={styles.page}>
      <div className={styles.picker}>
        <header className={styles.title}>
          <h1>{title}</h1>
          {onClear && (
            <button type="button" className={styles.quiet} onClick={onClear}>
              {t('clear')}
            </button>
          )}
        </header>
        <p className={styles.hint}>{t('mouse_hint')}</p>
        {groups.map(({ name, content }) => (
          <section key={name} className={styles.group}>
            <h2>{name}</h2>
            {content}
          </section>
        ))}
        {summary && (
          <button
            type="button"
            className={styles.follow}
            onClick={() => result.current?.scrollIntoView({ block: 'start' })}
          >
            <span>{summary}</span>
            <span>{t('details')} ↓</span>
          </button>
        )}
      </div>
      <section ref={result} className={styles.result}>
        {children}
      </section>
    </div>
  );
}

/** The one number the page is about. */
export function BigTotal({ value, label }: { value: string; label: string }) {
  return (
    <p className={styles.total} role="status">
      <b>{value}</b> {label}
    </p>
  );
}

export function ResultPart({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={styles.part}>
      <h2>{title}</h2>
      {children}
    </div>
  );
}
