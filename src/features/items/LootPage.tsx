import { useState } from 'react';
import { Link, NavLink, Outlet, useMatch } from 'react-router';
import { useI18n } from '@/i18n';
import { LOOT_KINDS, lootSources, type LootKind } from '@/lib/gameData';
import { normalize } from '@/lib/itemSearch';
import { Chips } from '@/ui/Chips';
import styles from './Items.module.css';
import { SearchField } from './SearchField';
import { SectionSwitch } from './SectionSwitch';

export function LootPage() {
  const { t, localName, compare, language } = useI18n();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<LootKind | 'all'>('all');
  const detailOpen = useMatch('/loot/:id') !== null;

  const text = normalize(query);
  const found = lootSources
    .filter((source) => kind === 'all' || source.kind === kind)
    .filter((source) =>
      [...Object.values(source.name), source.id].some((name) => normalize(name).includes(text)),
    )
    .sort(
      (a, b) =>
        LOOT_KINDS.indexOf(a.kind) - LOOT_KINDS.indexOf(b.kind) ||
        compare(localName(a.name), localName(b.name)),
    );

  return (
    <div className={styles.page} data-detail={detailOpen}>
      <section className={styles.listPane} aria-label={t('loot_title')}>
        {!detailOpen && <h1 className="sr-only">{t('loot_title')}</h1>}
        <SectionSwitch />
        <SearchField hint={t('loot_search_hint')} value={query} onChange={setQuery} />
        <Chips
          label={t('view_as')}
          value={kind}
          options={[
            { value: 'all', text: t('all') },
            ...LOOT_KINDS.map((value) => ({ value, text: t(`kind_${value}`) })),
          ]}
          onChange={setKind}
        />
        {found.length === 0 && <p className="muted">{t('nothing_found')}</p>}
        <ul className={styles.list}>
          {found.map((source) => (
            <li key={source.id}>
              <NavLink to={`/loot/${encodeURIComponent(source.id)}`}>
                <span className={styles.names}>
                  <b>{localName(source.name)}</b>
                  <small>{language === 'en' ? t(`kind_${source.kind}`) : source.name.en}</small>
                </span>
              </NavLink>
            </li>
          ))}
        </ul>
      </section>
      <div className={styles.detailPane}>
        {detailOpen && (
          <Link className={`button small ${styles.back}`} to="/loot">
            ← {t('back')}
          </Link>
        )}
        <Outlet />
      </div>
    </div>
  );
}
