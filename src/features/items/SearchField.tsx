import { useRef } from 'react';
import { useI18n } from '@/i18n';
import { useHotkey } from '@/lib/useHotkey';
import { Icon } from '@/ui/Icon';
import styles from './Items.module.css';

interface SearchFieldProps {
  hint: string;
  value: string;
  onChange: (value: string) => void;
}

export function SearchField({ hint, value, onChange }: SearchFieldProps) {
  const { t } = useI18n();
  const input = useRef<HTMLInputElement>(null);
  useHotkey('Slash', () => {
    input.current?.select();
  });
  return (
    <div className={styles.search}>
      <Icon name="search" />
      <input
        ref={input}
        type="search"
        aria-keyshortcuts="/"
        aria-label={t('search')}
        placeholder={hint}
        autoComplete="off"
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          // the first Escape clears the text, the next one leaves the field
          if (value) onChange('');
          else event.currentTarget.blur();
        }}
      />
      <kbd>/</kbd>
    </div>
  );
}
