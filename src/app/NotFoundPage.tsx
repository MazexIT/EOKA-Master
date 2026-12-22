import { Link } from 'react-router';
import { useI18n } from '@/i18n';

export function NotFoundPage() {
  const { t } = useI18n();
  return (
    <div className="panel">
      <h1>{t('not_found_title')}</h1>
      <p className="muted">{t('not_found_text')}</p>
      <Link className="button primary" to="/items">
        {t('go_home')}
      </Link>
    </div>
  );
}
