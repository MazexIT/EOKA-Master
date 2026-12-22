import { Link } from 'react-router';
import { ItemIcon } from '@/ui/ItemIcon';
import styles from './Items.module.css';
import { useItemNames } from './useItemNames';

interface ItemChipsProps {
  /** `amount` is already formatted for the current language. */
  entries: { id: string; amount?: string; note?: string }[];
}

export function ItemChips({ entries }: ItemChipsProps) {
  const { shortName } = useItemNames();
  return (
    <ul className={styles.itemChips}>
      {entries.map(({ id, amount, note }, index) => (
        <li key={`${id}-${String(index)}`}>
          <Link to={`/items/${encodeURIComponent(id)}`}>
            <ItemIcon id={id} size="tiny" />
            {amount && <b>{amount}</b>}
            <span>{shortName(id)}</span>
            {note && <small>{note}</small>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
