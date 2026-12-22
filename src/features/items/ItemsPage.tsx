import { useDeferredValue, useState } from 'react';
import { Link, Outlet, useMatch, useNavigate } from 'react-router';
import { z } from 'zod';
import { useI18n } from '@/i18n';
import { CATEGORIES } from '@/lib/gameData';
import { findItems, hasTiers, TIERS } from '@/lib/itemSearch';
import { createStore } from '@/lib/storage';
import { useStore } from '@/lib/useStore';
import { useHotkey } from '@/lib/useHotkey';
import { Chips } from '@/ui/Chips';
import { ItemGrid } from './ItemGrid';
import styles from './Items.module.css';
import { SearchField } from './SearchField';
import { SectionSwitch } from './SectionSwitch';

const PAGE = 120;

const filterStore = createStore(
  'items',
  z.object({ category: z.enum(['all', ...CATEGORIES]), tier: z.union([z.literal('all'), z.literal(TIERS)]) }),
  { category: 'all', tier: 'all' },
);

export function ItemsPage() {
  const { t } = useI18n();
  const [filter, setFilter] = useStore(filterStore);
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const detailOpen = useMatch('/items/:id') !== null;
  const navigate = useNavigate();
  useHotkey('Escape', () => {
    if (detailOpen) void navigate('/items', { viewTransition: true });
  });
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
        <ItemGrid items={found.slice(0, limit)} />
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
      <div className={styles.detailPane} hidden={!detailOpen}>
        <Link className={`button small ${styles.back}`} to="/items" viewTransition>
          ← {t('back')}
        </Link>
        <Outlet />
      </div>
    </div>
  );
}
