import { useI18n } from '@/i18n';
import { storageAvailable } from '@/lib/storage';
import { ResetDataButton } from '@/ui/ResetDataButton';
import { Hotkeys } from './Hotkeys';
import styles from './Info.module.css';

export function InfoPage() {
  const { t } = useI18n();
  return (
    <div className={styles.info}>
      <h1>{t('tab_info')}</h1>
      <Hotkeys />
      <div className="panel">
        <h2>{t('data_title')}</h2>
        <p className="muted">{t(storageAvailable() ? 'data_text' : 'data_blocked')}</p>
        <ResetDataButton />
      </div>
    </div>
  );
}
