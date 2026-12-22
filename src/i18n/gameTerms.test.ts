import { expect, it } from 'vitest';
import { gameValue } from './gameTerms';

it.each([
  ['+75 over 30.0 sec', '+75 за 30 с', '+75 over 30 sec'],
  ['30 min', '30 хв', '30 min'],
  ['2 hours', '2 год', '2 hours'],
  ['1.5 hours', '1,5 год', '1.5 hours'],
  ['-20%', '-20%', '-20%'],
])('writes %s in the current language', (value, uk, en) => {
  expect(gameValue(value, 'uk')).toBe(uk);
  expect(gameValue(value, 'en')).toBe(en);
});
