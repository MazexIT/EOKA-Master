import { z } from 'zod';
import { createStore } from '@/lib/storage';
import { useStore } from '@/lib/useStore';
import { en } from './en';
import { ru } from './ru';
import { uk, type Messages } from './uk';

export const LANGUAGES = ['uk', 'en', 'ru'] as const;
export type Language = (typeof LANGUAGES)[number];
export type MessageKey = keyof Messages;

const messages: Record<Language, Messages> = { uk, en, ru };

export function detectLanguage(preferred: readonly string[]): Language {
  for (const tag of preferred) {
    const code = tag.toLowerCase().split('-')[0];
    const match = LANGUAGES.find((language) => language === code);
    if (match) return match;
  }
  return 'uk';
}

const languageStore = createStore('language', z.enum(LANGUAGES), detectLanguage(navigator.languages));

const LOCALES: Record<Language, string> = { uk: 'uk-UA', en: 'en-US', ru: 'ru-RU' };

export type LocalName = { en: string } & Partial<Record<Language, string>>;

function buildI18n(language: Language) {
  const whole = new Intl.NumberFormat(LOCALES[language], { maximumFractionDigits: 0 });
  const precise = new Intl.NumberFormat(LOCALES[language], { maximumFractionDigits: 1 });
  const unit = (name: 'hour' | 'minute' | 'second') =>
    new Intl.NumberFormat(LOCALES[language], {
      style: 'unit',
      unit: name,
      unitDisplay: 'short',
      maximumFractionDigits: 1,
    });
  const units = { hour: unit('hour'), minute: unit('minute'), second: unit('second') };

  return {
    t: (key: MessageKey, values?: Record<string, string | number>) =>
      messages[language][key].replace(/\{(\w+)\}/g, (_, name: string) => String(values?.[name] ?? '')),
    number: (value: number) => whole.format(value),
    decimal: (value: number) => precise.format(value),
    duration: (seconds: number) => {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const rest = seconds % 60;
      const parts = [];
      if (hours) parts.push(units.hour.format(hours));
      if (minutes) parts.push(units.minute.format(minutes));
      if ((rest && !hours) || parts.length === 0) parts.push(units.second.format(rest));
      return parts.join(' ');
    },
    localName: (name: LocalName) => name[language] ?? name.en,
    compare: new Intl.Collator(LOCALES[language]).compare,
  };
}

const built: Record<Language, ReturnType<typeof buildI18n>> = {
  uk: buildI18n('uk'),
  en: buildI18n('en'),
  ru: buildI18n('ru'),
};

export function useI18n() {
  const [language, setLanguage] = useStore(languageStore);
  return { language, setLanguage, ...built[language] };
}
