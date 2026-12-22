import { Link, useParams } from 'react-router';
import { NotFoundPage } from '@/app/NotFoundPage';
import { useI18n } from '@/i18n';
import { gameTerm } from '@/i18n/gameTerms';
import { getDrops, getItem, getUses, type Item } from '@/lib/gameData';
import { CopyButton } from '@/ui/CopyButton';
import { ItemIcon } from '@/ui/ItemIcon';
import { ChanceTable } from './ChanceTable';
import { CraftPanel } from './CraftPanel';
import { ItemChips } from './ItemChips';
import styles from './Items.module.css';
import { RecyclePanel } from './RecyclePanel';
import { SimpleTable } from './SimpleTable';
import { useItemNames } from './useItemNames';

export function ItemDetail() {
  const item = getItem(useParams().id ?? '');
  // The key resets typed quantities when another item is opened.
  return item ? <ItemArticle key={item.id} item={item} /> : <NotFoundPage />;
}

function ItemArticle({ item }: { item: Item }) {
  const { t, language, localName, number, decimal, duration } = useI18n();
  const { fullName, shortName } = useItemNames();
  const drops = getDrops(item.id);
  const uses = getUses(item.id);
  const itemLink = (id: string) => <Link to={`/items/${encodeURIComponent(id)}`}>{shortName(id)}</Link>;
  const pairs = (rows: [string, string][]) =>
    rows.map(([label, value]) => [gameTerm(label, language), value]);

  return (
    <article className="stack">
      <header className={styles.header}>
        <ItemIcon id={item.id} size="large" />
        <div>
          <h1>{localName(item.name)}</h1>
          {localName(item.name) !== item.name.en && <p className="muted">{item.name.en}</p>}
          <p className={styles.tags}>
            <span className={styles.tag}>{t(`cat_${item.category}`)}</span>
            {item.stack && (
              <span className={styles.tag}>
                {t('stack')}: {number(item.stack)}
              </span>
            )}
            {item.despawn && (
              <span className={styles.tag}>
                {t('despawn')}: {duration(item.despawn)}
              </span>
            )}
            {(['uses', 'makes', 'capacity'] as const).map((kind) => {
              const power = item.power?.[kind];
              return power ? (
                <span key={kind} className={styles.tag}>
                  {t(`power_${kind}`)}: {number(power)} {kind === 'capacity' ? 'rWm' : 'rW'}
                </span>
              ) : null;
            })}
          </p>
          <div className="row">
            <CopyButton text={String(item.gameId)} label={t('copy_id')} />
            <CopyButton text={item.id} label={t('copy_name')} />
          </div>
        </div>
      </header>

      {item.craft && <CraftPanel recipe={item.craft} />}

      <section className="panel wide">
        <h2>{t('where_drops')}</h2>
        {drops.length > 0 ? (
          <>
            <ChanceTable
              heading={t('source')}
              rows={drops.map(({ source, amount, chance }) => ({
                key: source.id,
                amount,
                chance,
                label: <Link to={`/loot/${encodeURIComponent(source.id)}`}>{localName(source.name)}</Link>,
              }))}
            />
            <p className="muted small-text">{t('chance_note')}</p>
          </>
        ) : (
          !item.gathered && <p className="muted">{t('no_loot')}</p>
        )}
        {item.gathered && (
          <SimpleTable
            head={[t('gathered'), t('amount')]}
            rows={item.gathered.map(([from, amount]) => [gameTerm(from, language), amount])}
          />
        )}
      </section>

      {item.recycle && <RecyclePanel item={item} />}

      {item.research && (
        <section className="panel">
          <h2>{t('research')}</h2>
          <dl className={styles.facts}>
            {item.research.table && (
              <>
                <dt>{t('research_table')}</dt>
                <dd>
                  {number(item.research.table)} · {shortName('scrap')}
                </dd>
              </>
            )}
            {item.research.workbench && (
              <>
                <dt>{t('tech_tree')}</dt>
                <dd>
                  {item.research.workbench === 'engineering'
                    ? t('tech_engineering')
                    : t('tech_workbench', {
                        n: item.research.workbench,
                        cur: t(`blueprint_${item.research.workbench as 1 | 2 | 3}`),
                      })}
                </dd>
              </>
            )}
          </dl>
          {item.research.known && <p>{t('known_default')}</p>}
          <p className="muted small-text">{t('research_note')}</p>
        </section>
      )}

      {item.smelting && (
        <section className="panel wide">
          <h2>{t('smelting')}</h2>
          <SimpleTable
            head={[t('station'), t('output'), t('seconds_per_unit'), t('wood_per_unit')]}
            rows={item.smelting.map(([station, result, seconds, wood]) => [
              fullName(station),
              itemLink(result),
              decimal(seconds),
              wood === null ? '' : decimal(wood),
            ])}
          />
        </section>
      )}

      {item.processes && (
        <section className="panel wide">
          <h2>{t('processes')}</h2>
          <SimpleTable
            head={[t('input'), t('output'), t('amount'), t('seconds')]}
            rows={item.processes.map(([input, result, amount, seconds]) => [
              itemLink(input),
              shortName(result),
              amount,
              decimal(seconds),
            ])}
          />
        </section>
      )}

      {item.ammo && (
        <section className="panel wide">
          <h2>{t('ammo')}</h2>
          <SimpleTable
            head={[t('ammo_type'), t('damage'), 'DPS', t('velocity'), t('headshot')]}
            rows={item.ammo.map(([id, ...values]) => [itemLink(id), ...values])}
          />
        </section>
      )}

      {item.fits && (
        <section className="panel">
          <h2>{t('fits')}</h2>
          <ItemChips entries={item.fits.map((id) => ({ id }))} />
        </section>
      )}

      {(['stats', 'protection', 'effects'] as const).map((kind) => {
        const rows = item[kind];
        return rows ? (
          <section key={kind} className="panel wide">
            <h2>{t(kind)}</h2>
            <SimpleTable rows={pairs(rows)} />
          </section>
        ) : null;
      })}

      {item.buffs && (
        <section className="panel wide">
          <h2>{t('buffs')}</h2>
          <SimpleTable
            rows={item.buffs.map(([label = '', ...values]) => [gameTerm(label, language), ...values])}
          />
        </section>
      )}

      {uses.length > 0 && (
        <section className="panel">
          <h2>
            {t('used_in')} ({uses.length})
          </h2>
          <ItemChips entries={uses.map((use) => ({ id: use.item.id, note: `×${number(use.quantity)}` }))} />
        </section>
      )}
      <p className="muted small-text">{t('data_date')}</p>
    </article>
  );
}
