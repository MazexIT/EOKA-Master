import { Link, useParams, useViewTransitionState } from 'react-router';
import { useI18n } from '@/i18n';
import type { Item } from '@/lib/gameData';
import { tierOf } from '@/lib/itemSearch';
import { ItemIcon } from '@/ui/ItemIcon';
import styles from '@/ui/Tiles.module.css';
import { iconTransition } from './transition';

export function ItemGrid({ items }: { items: Item[] }) {
  const { id } = useParams();
  return (
    <ul className={styles.grid}>
      {items.map((item) => (
        <li key={item.id}>
          <ItemTile item={item} open={item.id === id} />
        </li>
      ))}
    </ul>
  );
}

/** Keeps model numbers such as LR-300 on one line. */
const unbroken = (name: string) => name.replace(/-(?=\d)/g, '\u2011');

function ItemTile({ item, open }: { item: Item; open: boolean }) {
  const { t, localName } = useI18n();
  const to = `/items/${encodeURIComponent(item.id)}`;
  // While an item is open its drawing belongs to the header, so the tile gives the name up.
  const moving = useViewTransitionState(to) && !open;
  const tier = tierOf(item);
  return (
    <Link
      className={styles.tile}
      to={to}
      viewTransition
      aria-current={open ? 'page' : undefined}
      title={item.name.en}
    >
      <span style={moving ? iconTransition(item.id) : undefined}>
        <ItemIcon id={item.id} size="medium" />
      </span>
      <span className={styles.name}>{unbroken(localName(item.name))}</span>
      {typeof tier === 'number' && tier > 0 && (
        <span className={styles.corner}>
          <span className="sr-only">{t('workbench')} </span>
          {t(`tier_${tier as 1 | 2 | 3}`)}
        </span>
      )}
    </Link>
  );
}
