import type { ReactNode } from 'react';
import styles from './Choice.module.css';
import { ItemIcon } from './ItemIcon';

interface ChoiceProps {
  /** Drawing to show, and its name for the tooltip and screen readers. */
  icon?: { id: string; name: string };
  chosen: boolean;
  onChoose: () => void;
  children: ReactNode;
}

export function Choice({ icon, chosen, onChoose, children }: ChoiceProps) {
  return (
    <button
      type="button"
      className={styles.choice}
      title={icon?.name}
      aria-pressed={chosen}
      onClick={onChoose}
    >
      {icon && (
        <>
          <ItemIcon id={icon.id} size="small" />
          <span className="sr-only">{icon.name} </span>
        </>
      )}
      {children}
    </button>
  );
}
