import { Link, useParams } from 'react-router';
import { NotFoundPage } from '@/app/NotFoundPage';
import { useI18n } from '@/i18n';
import { getLootSource } from '@/lib/gameData';
import { ItemIcon } from '@/ui/ItemIcon';
import { ChanceTable } from './ChanceTable';
import styles from './Items.module.css';
import { useItemNames } from './useItemNames';

export function LootDetail() {
  const { t, localName, language } = useI18n();
  const { fullName } = useItemNames();
  const source = getLootSource(useParams().id ?? '');
  if (!source) return <NotFoundPage />;

  return (
    <article className="stack">
      <header>
        <h1>{localName(source.name)}</h1>
        {language !== 'en' && source.name.en !== localName(source.name) && (
          <p className="muted">{source.name.en}</p>
        )}
        <p className={styles.tags}>
          <span className={styles.tag}>{t(`kind_${source.kind}`)}</span>
          {source.slots && (
            <span className={styles.tag}>
              {t('slots')}: {source.slots}
            </span>
          )}
          <span className={styles.tag}>{t('items_count', { n: source.loot.length })}</span>
        </p>
      </header>
      <ChanceTable
        heading={t('item')}
        rows={[...source.loot]
          .sort((a, b) => b[2] - a[2])
          .map(([id, amount, chance]) => ({
            key: id,
            amount,
            chance,
            label: (
              <Link className={styles.rowLink} to={`/items/${encodeURIComponent(id)}`}>
                <ItemIcon id={id} size="tiny" />
                {fullName(id)}
              </Link>
            ),
          }))}
      />
      <p className="muted small-text">{t('chance_note')}</p>
    </article>
  );
}
