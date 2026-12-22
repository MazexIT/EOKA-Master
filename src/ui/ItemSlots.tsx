import { Link } from 'react-router';
import { ItemIcon } from './ItemIcon';
import styles from './ItemSlots.module.css';
import { useItemNames } from './useItemNames';

interface ItemSlotsProps {
  /** `amount` is already formatted for the current language. */
  entries: { id: string; amount?: string; note?: string }[];
}

/** Items the way the game shows them: a slot with the amount in its corner. */
export function ItemSlots({ entries }: ItemSlotsProps) {
  const { shortName } = useItemNames();
  return (
    <ul className={styles.slots}>
      {entries.map(({ id, amount, note }, index) => (
        <li key={`${id}-${String(index)}`}>
          <Link to={`/items/${encodeURIComponent(id)}`} viewTransition>
            <span className={styles.slot}>
              <ItemIcon id={id} size="small" />
              {amount && <b>{amount}</b>}
              {note && <small>{note}</small>}
            </span>
            <span className={styles.slotName}>{shortName(id)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
