import { useI18n } from '@/i18n';
import { useTheme } from '@/lib/theme';
import styles from './ThemeSwitch.module.css';

const RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

/** One drawing for both states: the sun loses its rays and a shadow slides over it to make a moon. */
export function ThemeSwitch() {
  const { t } = useI18n();
  const { theme, changeTheme } = useTheme();
  const label = t(theme === 'dark' ? 'theme_light' : 'theme_dark');
  return (
    <button
      type="button"
      className={styles.switch}
      aria-label={label}
      title={label}
      onClick={({ currentTarget }) => {
        const { left, top, width, height } = currentTarget.getBoundingClientRect();
        changeTheme(theme === 'dark' ? 'light' : 'dark', left + width / 2, top + height / 2);
      }}
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <mask id="theme-moon">
          <rect width="24" height="24" fill="#fff" />
          <circle className={styles.shadow} cx="17" cy="7.5" r="7" fill="#000" />
        </mask>
        <circle className={styles.disc} cx="12" cy="12" r="8" mask="url(#theme-moon)" />
        <g className={styles.rays}>
          {RAYS.map((angle) => (
            <path key={angle} d="M12 1.8v2.4" transform={`rotate(${String(angle)} 12 12)`} />
          ))}
        </g>
      </svg>
    </button>
  );
}
