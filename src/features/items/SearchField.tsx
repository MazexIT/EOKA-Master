import { useI18n } from '@/i18n';

interface SearchFieldProps {
  hint: string;
  value: string;
  onChange: (value: string) => void;
}

export function SearchField({ hint, value, onChange }: SearchFieldProps) {
  const { t } = useI18n();
  return (
    <input
      type="search"
      className="search"
      aria-label={t('search')}
      placeholder={hint}
      autoComplete="off"
      value={value}
      onChange={(event) => {
        onChange(event.target.value);
      }}
    />
  );
}
