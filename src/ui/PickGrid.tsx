import { useI18n } from '@/i18n';
import { ItemIcon } from './ItemIcon';
import { StepButton } from './Stepper';
import styles from './Tiles.module.css';

interface PickGridProps {
  options: { id: string; name: string; count: number }[];
  onStep: (id: string, by: number) => void;
}

/** Tiles that count: a tap adds one, the minus in the corner takes one away. */
export function PickGrid({ options, onStep }: PickGridProps) {
  const { number } = useI18n();
  return (
    <ul className={styles.grid}>
      {options.map(({ id, name, count }) => (
        <li key={id} className={count > 0 ? styles.picked : undefined}>
          <button
            type="button"
            className={styles.tile}
            onClick={() => {
              onStep(id, 1);
            }}
          >
            <ItemIcon id={id} size="medium" />
            <span className={styles.name}>{name}</span>
            {/* a new key restarts the small pop each time the number changes */}
            {count > 0 && (
              <b key={count} className={styles.count}>
                ×{number(count)}
              </b>
            )}
          </button>
          {count > 0 && (
            <StepButton
              by={-1}
              name={name}
              className={styles.minus}
              onStep={(by) => {
                onStep(id, by);
              }}
            />
          )}
        </li>
      ))}
    </ul>
  );
}
