import { NavLink } from 'react-router';
import { useI18n } from '@/i18n';
import styles from './Items.module.css';

export function SectionSwitch() {
  const { t } = useI18n();
  return (
    <nav className={styles.switch} aria-label={t('view_as')}>
      <NavLink to="/items" viewTransition>
        {t('items_title')}
      </NavLink>
      <NavLink to="/loot" viewTransition>
        {t('loot_title')}
      </NavLink>
    </nav>
  );
}
