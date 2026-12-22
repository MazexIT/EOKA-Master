import { useId, useState } from 'react';
import { useI18n } from '@/i18n';

const MAX = 1_000_000;

interface QuantityFieldProps {
  label: string;
  initial: number;
  onChange: (quantity: number) => void;
}

/** Keeps whatever is typed on screen, but reports only whole numbers from 1. */
export function QuantityField({ label, initial, onChange }: QuantityFieldProps) {
  const { t } = useI18n();
  const id = useId();
  const [text, setText] = useState(String(initial));
  const valid = (value: string) => /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= MAX;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={text}
        aria-invalid={!valid(text)}
        aria-describedby={valid(text) ? undefined : `${id}-error`}
        onChange={(event) => {
          setText(event.target.value);
          if (valid(event.target.value)) onChange(Number(event.target.value));
        }}
      />
      {!valid(text) && (
        <span id={`${id}-error`} className="field-error">
          {t('quantity_bad')}
        </span>
      )}
    </div>
  );
}
