import { describe, expect, it } from 'vitest';
import { en } from './en';
import { ru } from './ru';
import { uk } from './uk';

describe('translations', () => {
  it('has no empty text', () => {
    for (const messages of [uk, en, ru]) {
      expect(Object.entries(messages).filter(([, text]) => !text.trim())).toEqual([]);
    }
  });
});
