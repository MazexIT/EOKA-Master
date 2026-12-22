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
  const change = (next: string) => {
    setText(next);
    if (valid(next)) onChange(Number(next));
  };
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
          change(event.target.value);
        }}
        onKeyDown={(event) => {
          const direction = { ArrowUp: 1, ArrowDown: -1 }[event.key];
          if (!direction || !valid(text)) return;
          event.preventDefault();
          const step = direction * (event.shiftKey ? 10 : 1);
          change(String(Math.min(MAX, Math.max(1, Number(text) + step))));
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
