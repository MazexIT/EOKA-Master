import { useI18n } from '@/i18n';
import { ResetDataButton } from '@/ui/ResetDataButton';

/** Shown when a page crashes, so the user always has a way out. */
export function ErrorPage() {
  const { t } = useI18n();
  return (
    <div className="panel" role="alert">
      <h1>{t('error_title')}</h1>
      <p className="muted">{t('error_text')}</p>
      <div className="row">
        <button
          type="button"
          className="button primary"
          onClick={() => {
            window.location.reload();
          }}
        >
          {t('reload')}
        </button>
        <ResetDataButton />
      </div>
    </div>
  );
}
