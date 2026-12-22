import { describe, expect, it } from 'vitest';
import { detectLanguage } from '.';
import { en } from './en';
import { ru } from './ru';
import { uk } from './uk';

describe('translations', () => {
  it('has no empty text', () => {
    for (const messages of [uk, en, ru]) {
      expect(Object.entries(messages).filter(([, text]) => !text.trim())).toEqual([]);
    }
  });

  it.each([
    [['uk-UA'], 'uk'],
    [['de-DE', 'en-US'], 'en'],
    [['ru'], 'ru'],
    [['de'], 'uk'],
    [[], 'uk'],
  ] as const)('picks a language for %j', (preferred, expected) => {
    expect(detectLanguage(preferred)).toBe(expected);
  });
});
