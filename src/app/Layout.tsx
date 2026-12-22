import { useEffect, useRef } from 'react';
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { LANGUAGES, useI18n } from '@/i18n';
import { Icon } from '@/ui/Icon';
import { Spark } from '@/ui/Spark';
import { ThemeSwitch } from '@/ui/ThemeSwitch';
import styles from './Layout.module.css';
import { PRIMARY_SECTIONS, SECTIONS, type Section } from './sections';

const LANGUAGE_LABELS = { uk: 'UA', en: 'EN', ru: 'RU' } as const;
const MORE_SECTIONS = SECTIONS.filter((section) => !PRIMARY_SECTIONS.includes(section));

export function Layout() {
  const { language, setLanguage, t } = useI18n();
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);

  const root = pathname.split('/')[1];
  const current = SECTIONS.find((section) => section === (root === 'loot' ? 'items' : root));
  const inMore = current !== undefined && MORE_SECTIONS.includes(current);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = current ? `${t(`tab_${current}`)} | EOKA Master` : 'EOKA Master';
  }, [language, current, t]);

  useEffect(() => {
    sheet.current?.close();
  }, [pathname]);

  const link = (section: Section) => (
    <Link
      key={section}
      to={`/${section}`}
      viewTransition
      aria-current={section === current ? 'page' : undefined}
    >
      <span className={styles.mark} />
      <Icon name={section} />
      <span>{t(`tab_${section}`)}</span>
    </Link>
  );

  return (
    <>
      <button type="button" className={styles.skip} onClick={() => main.current?.focus()}>
        {t('skip')}
      </button>
      <header className={styles.top}>
        <Link className={styles.brand} to="/items" viewTransition title={t('brand_sub')}>
          <Spark />
          EOKA Master
        </Link>
        <div className={styles.settings}>
          <div className={styles.languages} role="group" aria-label={t('language')}>
            {LANGUAGES.map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={code === language}
                onClick={() => {
                  setLanguage(code);
                }}
              >
                {LANGUAGE_LABELS[code]}
              </button>
            ))}
          </div>
          <ThemeSwitch />
        </div>
      </header>

      <div className={styles.shell}>
        <nav className={styles.side} aria-label={t('sections')}>
          {SECTIONS.map(link)}
        </nav>
        <div className={styles.content}>
          <main ref={main} tabIndex={-1}>
            <Outlet />
          </main>
          <footer className={styles.notice}>{t('notice')}</footer>
        </div>
      </div>

      <nav className={styles.bottom} aria-label={t('sections')}>
        {PRIMARY_SECTIONS.map(link)}
        <button
          type="button"
          className={inMore ? styles.active : undefined}
          aria-haspopup="dialog"
          onClick={() => sheet.current?.showModal()}
        >
          <Icon name="more" />
          <span>{inMore ? t(`tab_${current}`) : t('more')}</span>
        </button>
      </nav>
      <dialog ref={sheet} className={styles.sheet} aria-label={t('more')}>
        <h2>{t('more')}</h2>
        <nav aria-label={t('more')}>{MORE_SECTIONS.map(link)}</nav>
        <button type="button" className="button" onClick={() => sheet.current?.close()}>
          {t('close')}
        </button>
      </dialog>
      <ScrollRestoration />
    </>
  );
}
