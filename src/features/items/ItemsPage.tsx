import { useDeferredValue, useState } from 'react';
import { Link, NavLink, Outlet, useMatch } from 'react-router';
import { z } from 'zod';
import { useI18n } from '@/i18n';
import { CATEGORIES } from '@/lib/gameData';
import { findItems, hasTiers, TIERS, tierOf } from '@/lib/itemSearch';
import { createStore } from '@/lib/storage';
import { useStore } from '@/lib/useStore';
import { Chips } from '@/ui/Chips';
import { ItemIcon } from '@/ui/ItemIcon';
import styles from './Items.module.css';
import { SearchField } from './SearchField';
import { SectionSwitch } from './SectionSwitch';

const PAGE = 100;

const filterStore = createStore(
  'items',
  z.object({ category: z.enum(['all', ...CATEGORIES]), tier: z.union([z.literal('all'), z.literal(TIERS)]) }),
  { category: 'all', tier: 'all' },
);

export function ItemsPage() {
  const { t, localName, language } = useI18n();
  const [filter, setFilter] = useStore(filterStore);
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const detailOpen = useMatch('/items/:id') !== null;
  const deferredQuery = useDeferredValue(query);
  const found = findItems({ query: deferredQuery, ...filter });
  const showTiers = filter.category !== 'all' && hasTiers(filter.category);

  return (
    <div className={styles.page} data-detail={detailOpen}>
      <section className={styles.listPane} aria-label={t('items_title')}>
        {!detailOpen && <h1 className="sr-only">{t('items_title')}</h1>}
        <SectionSwitch />
        <SearchField
          hint={t('items_search_hint')}
          value={query}
          onChange={(value) => {
            setQuery(value);
            setLimit(PAGE);
          }}
        />
        <Chips
          label={t('view_as')}
          value={filter.category}
          options={[
            { value: 'all', text: t('all') },
            ...CATEGORIES.map((category) => ({ value: category, text: t(`cat_${category}`) })),
          ]}
          onChange={(category) => {
            setFilter({ category, tier: 'all' });
            setLimit(PAGE);
          }}
        />
        {showTiers && (
          <Chips
            label={t('workbench')}
            value={filter.tier}
            options={[
              { value: 'all', text: t('tier_all') },
              ...TIERS.map((tier) => ({ value: tier, text: t(`tier_${tier}`) })),
            ]}
            onChange={(tier) => {
              setFilter((current) => ({ ...current, tier }));
              setLimit(PAGE);
            }}
          />
        )}
        {found.length === 0 && <p className="muted">{t('nothing_found')}</p>}
        <ul className={styles.list}>
          {found.slice(0, limit).map((item) => {
            const tier = tierOf(item);
            const name = localName(item.name);
            return (
              <li key={item.id}>
                <NavLink to={`/items/${encodeURIComponent(item.id)}`}>
                  <ItemIcon id={item.id} />
                  <span className={styles.names}>
                    <b>{name}</b>
                    <small>
                      {language === 'en' || name === item.name.en ? t(`cat_${item.category}`) : item.name.en}
                    </small>
                  </span>
                  {typeof tier === 'number' && tier > 0 && (
                    <span className={styles.tag}>{t(`tier_${tier as 1 | 2 | 3}`)}</span>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
        {found.length > limit && (
          <button
            type="button"
            className="button"
            onClick={() => {
              setLimit(limit + PAGE);
            }}
          >
            {t('show_more', { n: found.length - limit })}
          </button>
        )}
      </section>
      <div className={styles.detailPane}>
        {detailOpen && (
          <Link className={`button small ${styles.back}`} to="/items">
            ← {t('back')}
          </Link>
        )}
        <Outlet />
      </div>
    </div>
  );
}
