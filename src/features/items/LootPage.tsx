import { useState } from 'react';
import { Link, NavLink, Outlet, useMatch, useNavigate } from 'react-router';
import { useI18n } from '@/i18n';
import { LOOT_KINDS, lootSources, type LootKind } from '@/lib/gameData';
import { normalize } from '@/lib/itemSearch';
import { useHotkey } from '@/lib/useHotkey';
import { Chips } from '@/ui/Chips';
import styles from './Items.module.css';
import { SearchField } from './SearchField';
import { SectionSwitch } from './SectionSwitch';

export function LootPage() {
  const { t, localName, compare } = useI18n();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<LootKind | 'all'>('all');
  const detailOpen = useMatch('/loot/:id') !== null;
  const navigate = useNavigate();
  useHotkey('Escape', () => {
    if (detailOpen) void navigate('/loot', { viewTransition: true });
  });

  const text = normalize(query);
  const found = lootSources
    .filter((source) => kind === 'all' || source.kind === kind)
    .filter((source) =>
      [...Object.values(source.name), source.id].some((name) => normalize(name).includes(text)),
    )
    .sort((a, b) => compare(localName(a.name), localName(b.name)));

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
        {LOOT_KINDS.map((group) => {
          const sources = found.filter((source) => source.kind === group);
          if (sources.length === 0) return null;
          return (
            <section key={group} className={styles.group}>
              <h2>{t(`kind_${group}`)}</h2>
              <ul className={styles.sources}>
                {sources.map((source) => (
                  <li key={source.id}>
                    <NavLink
                      to={`/loot/${encodeURIComponent(source.id)}`}
                      viewTransition
                      title={source.name.en}
                    >
                      {localName(source.name)}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </section>
      <div className={styles.detailPane} hidden={!detailOpen}>
        <Link className={`button small ${styles.back}`} to="/loot" viewTransition>
          ← {t('back')}
        </Link>
        <Outlet />
      </div>
    </div>
  );
}
