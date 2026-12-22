import { useI18n, type MessageKey } from '@/i18n';
import styles from './Hotkeys.module.css';

const HOTKEYS: { keys: (MessageKey | `=${string}`)[]; text: MessageKey }[] = [
  { keys: ['key_left'], text: 'hotkey_add' },
  { keys: ['key_right'], text: 'hotkey_remove' },
  { keys: ['=Shift', 'key_click'], text: 'hotkey_five' },
  { keys: ['=/'], text: 'hotkey_search' },
  { keys: ['=Esc'], text: 'hotkey_back' },
  { keys: ['=↑', '=↓'], text: 'hotkey_number' },
];

export function Hotkeys() {
  const { t } = useI18n();
  return (
    <section className={`panel ${styles.hotkeys}`}>
      <h2>{t('hotkeys')}</h2>
      <dl>
        {HOTKEYS.map(({ keys, text }) => (
          <div key={text}>
            <dt>
              {keys.map((key) => (
                <kbd key={key}>{key.startsWith('=') ? key.slice(1) : t(key as MessageKey)}</kbd>
              ))}
            </dt>
            <dd>{t(text)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
