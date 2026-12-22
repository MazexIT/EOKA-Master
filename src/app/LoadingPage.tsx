import { useI18n } from '@/i18n';

export function LoadingPage() {
  const { t } = useI18n();
  return (
    <p className="muted" role="status" style={{ padding: 20 }}>
      {t('loading')}
    </p>
  );
}
