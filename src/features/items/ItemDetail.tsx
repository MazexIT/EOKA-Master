import { Link, useNavigate, useParams } from 'react-router';
import { NotFoundPage } from '@/app/NotFoundPage';
import { useI18n } from '@/i18n';
import { gameTerm, gameValue } from '@/i18n/gameTerms';
import { getDrops, getItem, getUses, type Item } from '@/lib/gameData';
import { changeCount, isRaidTarget, raidStore } from '@/lib/raid';
import { CopyButton } from '@/ui/CopyButton';
import { ItemIcon } from '@/ui/ItemIcon';
import { Fact } from './Fact';
import { ChanceTable } from './ChanceTable';
import { CraftPanel } from './CraftPanel';
import { ItemSlots } from '@/ui/ItemSlots';
import styles from './Items.module.css';
import { RecyclePanel } from './RecyclePanel';
import { SimpleTable } from './SimpleTable';
import { iconTransition } from './transition';
import { useItemNames } from '@/ui/useItemNames';

export function ItemDetail() {
  const item = getItem(useParams().id ?? '');
  // The key resets typed quantities when another item is opened.
  return item ? <ItemArticle key={item.id} item={item} /> : <NotFoundPage />;
}

function ItemArticle({ item }: { item: Item }) {
  const { t, language, localName, number, decimal, duration } = useI18n();
  const { fullName, shortName } = useItemNames();
  const navigate = useNavigate();
  const drops = getDrops(item.id);
  const uses = getUses(item.id);
  const itemLink = (id: string) => (
    <Link to={`/items/${encodeURIComponent(id)}`} viewTransition>
      {shortName(id)}
    </Link>
  );
  const pairs = (rows: [string, string][]) =>
    rows.map(([label, value]) => [gameTerm(label, language), gameValue(value, language)]);

  return (
    <article className={styles.article}>
      <header className={styles.header}>
        <span className={styles.portrait}>
          <span style={iconTransition(item.id)}>
            <ItemIcon id={item.id} size="large" />
          </span>
        </span>
        <div className={styles.headerText}>
          <h1>{localName(item.name)}</h1>
          {localName(item.name) !== item.name.en && <p className="muted">{item.name.en}</p>}
          <div className="row">
            <CopyButton text={String(item.gameId)} label={t('copy_id')} />
            <CopyButton text={item.id} label={t('copy_name')} />
            {isRaidTarget(item.id) && (
              <button
                type="button"
                className="button small primary"
                onClick={() => {
                  raidStore.set((entries) => changeCount(entries, item.id, 1));
                  void navigate('/raid', { viewTransition: true });
                }}
              >
                {t('add_to_raid')}
              </button>
            )}
          </div>
        </div>
      </header>

      <dl className={styles.facts}>
        <Fact label={t('view_category')}>{t(`cat_${item.category}`)}</Fact>
        {item.stack && <Fact label={t('stack')}>{number(item.stack)}</Fact>}
        {item.despawn && <Fact label={t('despawn')}>{duration(item.despawn)}</Fact>}
        {(['uses', 'makes', 'capacity'] as const).map((kind) => {
          const power = item.power?.[kind];
          return power ? (
            <Fact key={kind} label={t(`power_${kind}`)}>
              {number(power)} {kind === 'capacity' ? 'rWm' : 'rW'}
            </Fact>
          ) : null;
        })}
      </dl>

      {item.craft && <CraftPanel recipe={item.craft} />}

      <section>
        <h2>{t('where_drops')}</h2>
        {drops.length > 0 ? (
          <>
            <ChanceTable
              heading={t('source')}
              rows={drops.map(({ source, amount, chance }) => ({
                key: source.id,
                amount,
                chance,
                label: (
                  <Link to={`/loot/${encodeURIComponent(source.id)}`} viewTransition>
                    {localName(source.name)}
                  </Link>
                ),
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
        <section>
          <h2>{t('research')}</h2>
          <dl className={styles.facts}>
            {item.research.table && (
              <Fact label={t('research_table')}>
                {number(item.research.table)} {shortName('scrap').toLowerCase()}
              </Fact>
            )}
            {item.research.workbench && (
              <Fact label={t('tech_tree')}>
                {item.research.workbench === 'engineering'
                  ? t('tech_engineering')
                  : t('tech_workbench', {
                      n: item.research.workbench,
                      cur: t(`blueprint_${item.research.workbench as 1 | 2 | 3}`),
                    })}
              </Fact>
            )}
          </dl>
          {item.research.known && <p>{t('known_default')}</p>}
          <p className="muted small-text">{t('research_note')}</p>
        </section>
      )}

      {item.smelting && (
        <section>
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
        <section>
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
        <section>
          <h2>{t('ammo')}</h2>
          <SimpleTable
            head={[t('ammo_type'), t('damage'), 'DPS', t('velocity'), t('headshot')]}
            rows={item.ammo.map(([id, ...values]) => [
              itemLink(id),
              ...values.map((value) => (/^\d+(\.\d+)?$/.test(value) ? decimal(Number(value)) : value)),
            ])}
          />
        </section>
      )}

      {item.fits && (
        <section>
          <h2>{t('fits')}</h2>
          <ItemSlots entries={item.fits.map((id) => ({ id }))} />
        </section>
      )}

      {(['stats', 'protection', 'effects'] as const).map((kind) => {
        const rows = item[kind];
        return rows ? (
          <section key={kind}>
            <h2>{t(kind)}</h2>
            <SimpleTable rows={pairs(rows)} />
          </section>
        ) : null;
      })}

      {item.buffs && (
        <section>
          <h2>{t('buffs')}</h2>
          <SimpleTable
            rows={item.buffs.map(([label = '', ...values]) => [
              gameTerm(label, language),
              ...values.map((value) => gameValue(value, language)),
            ])}
          />
        </section>
      )}

      {uses.length > 0 && (
        <section>
          <h2>
            {t('used_in')} ({uses.length})
          </h2>
          <ItemSlots entries={uses.map((use) => ({ id: use.item.id, note: `×${number(use.quantity)}` }))} />
        </section>
      )}
      <p className="muted small-text">{t('data_date')}</p>
    </article>
  );
}
