import { useI18n } from '@/i18n';
import styles from './Stepper.module.css';

interface StepButtonProps {
  by: 1 | -1;
  /** What is being added or removed, for people who use a screen reader. */
  name: string;
  className?: string;
  onStep: (by: number) => void;
}

export function StepButton({ by, name, className, onStep }: StepButtonProps) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className={className ? `${styles.step} ${className}` : styles.step}
      aria-label={t(by > 0 ? 'add_one' : 'remove_one', { name })}
      onClick={() => {
        onStep(by);
      }}
    >
      {by > 0 ? '+' : '−'}
    </button>
  );
}

export function Stepper({
  count,
  name,
  onStep,
}: {
  count: number;
  name: string;
  onStep: (by: number) => void;
}) {
  const { number } = useI18n();
  return (
    <span className={styles.stepper}>
      <StepButton by={-1} name={name} onStep={onStep} />
      <b>{number(count)}</b>
      <StepButton by={1} name={name} onStep={onStep} />
    </span>
  );
}
