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

export function useI18n() {
  const [language, setLanguage] = useStore(languageStore);
  return { language, setLanguage, t: (key: MessageKey) => messages[language][key] };
}
