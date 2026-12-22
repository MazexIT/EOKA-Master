import type { Section } from '@/app/sections';
import { useI18n } from '@/i18n';

/** Stands in for a section until it has been moved from the old version. */
export function MovingPage({ section }: { section: Section }) {
  const { t } = useI18n();
  return (
    <div className="stack">
      <h1>{t(`tab_${section}`)}</h1>
      <div className="panel">
        <h2>{t('moving_title')}</h2>
        <p className="muted">{t('moving_text')}</p>
      </div>
    </div>
  );
}
