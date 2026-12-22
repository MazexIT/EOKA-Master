import { useI18n } from '@/i18n';
import { storageAvailable } from '@/lib/storage';
import { ResetDataButton } from '@/ui/ResetDataButton';

export function InfoPage() {
  const { t } = useI18n();
  return (
    <div className="stack">
      <h1>{t('tab_info')}</h1>
      <div className="panel">
        <h2>{t('data_title')}</h2>
        <p className="muted">{t(storageAvailable() ? 'data_text' : 'data_blocked')}</p>
        <ResetDataButton />
      </div>
    </div>
  );
}
