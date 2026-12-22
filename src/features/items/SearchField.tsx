import { useI18n } from '@/i18n';
import { Icon } from '@/ui/Icon';
import styles from './Items.module.css';

interface SearchFieldProps {
  hint: string;
  value: string;
  onChange: (value: string) => void;
}

export function SearchField({ hint, value, onChange }: SearchFieldProps) {
  const { t } = useI18n();
  return (
    <div className={styles.search}>
      <Icon name="search" />
      <input
        type="search"
        aria-label={t('search')}
        placeholder={hint}
        autoComplete="off"
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
    </div>
  );
}
