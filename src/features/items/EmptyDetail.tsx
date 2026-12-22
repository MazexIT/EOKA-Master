import { useI18n } from '@/i18n';

export function EmptyDetail({ kind }: { kind: 'item' | 'source' }) {
  const { t } = useI18n();
  return (
    <div className="panel">
      <h2>{t(`pick_${kind}`)}</h2>
      <p className="muted">{t(`pick_${kind}_text`)}</p>
    </div>
  );
}
