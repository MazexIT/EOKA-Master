import { useState } from 'react';
import { useI18n } from '@/i18n';
import { resetAllData } from '@/lib/storage';

export function ResetDataButton() {
  const { t } = useI18n();
  const [done, setDone] = useState(false);
  return (
    <>
      <button
        type="button"
        className="button"
        onClick={() => {
          if (!window.confirm(t('reset_confirm'))) return;
          resetAllData();
          setDone(true);
        }}
      >
        {t('reset')}
      </button>
      <span role="status">{done ? t('reset_done') : ''}</span>
    </>
  );
}
