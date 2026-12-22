import { useI18n } from '@/i18n';
import { ItemIcon } from './ItemIcon';
import { StepButton } from './Stepper';
import styles from './Tiles.module.css';

interface PickGridProps {
  options: { id: string; name: string; count: number }[];
  onStep: (id: string, by: number) => void;
}

/** How many one click changes. */
const stepOf = ({ shiftKey }: { shiftKey: boolean }) => (shiftKey ? 5 : 1);

/**
 * Tiles that count. The left mouse button (or a tap) adds one and the right one takes one away, five at a
 * time with Shift. On a phone the minus in the corner does the same, because there is no right button.
 */
export function PickGrid({ options, onStep }: PickGridProps) {
  const { number } = useI18n();
  return (
    <ul className={styles.grid}>
      {options.map(({ id, name, count }) => (
        <li
          key={id}
          className={count > 0 ? styles.picked : undefined}
          onContextMenu={(event) => {
            // a long press on a touch screen also lands here, and it should not change anything
            if ((event.nativeEvent as PointerEvent).pointerType === 'touch') return;
            event.preventDefault();
            if (count > 0) onStep(id, -stepOf(event));
          }}
        >
          <button
            type="button"
            className={styles.tile}
            onClick={(event) => {
              onStep(id, stepOf(event));
            }}
            onKeyDown={(event) => {
              if (!['-', 'Backspace', 'Delete'].includes(event.key) || count === 0) return;
              event.preventDefault();
              onStep(id, -1);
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
