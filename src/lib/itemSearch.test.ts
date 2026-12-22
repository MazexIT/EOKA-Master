import { describe, expect, it } from 'vitest';
import { items } from './gameData';
import { findItems, tierOf } from './itemSearch';

const search = (query: string) => findItems({ query, category: 'all', tier: 'all' }).map((item) => item.id);

describe('item search', () => {
  it.each([
    ['калаш', 'rifle.ak'],
    ['с4', 'explosive.timed'],
    ['сірка', 'sulfur'],
    ['сера', 'sulfur'],
    ['Medical Syringe', 'syringe.medical'],
    ['1545779598', 'rifle.ak'],
    ['rifle.ak', 'rifle.ak'],
    ['  РАКЕТА ', 'ammo.rocket.basic'],
  ])('finds %s', (query, expected) => {
    expect(search(query)[0]).toBe(expected);
  });

  it('opens with well-known items and still lists all of them once', () => {
    const all = search('');
    expect(all[0]).toBe('explosive.timed');
    expect(new Set(all).size).toBe(items.length);
    expect(all).toHaveLength(items.length);
  });

  it('returns nothing for nonsense', () => {
    expect(search('qwxz')).toEqual([]);
  });

  it('filters by category and workbench', () => {
    const found = findItems({ query: '', category: 'weapon', tier: 3 });
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((item) => item.category === 'weapon' && tierOf(item) === 3)).toBe(true);
  });

  it('ignores the workbench where it makes no sense', () => {
    expect(findItems({ query: '', category: 'resources', tier: 3 }).length).toBeGreaterThan(0);
  });

  it('shows the thing itself before its upgrades and variants', () => {
    const first = (query: string) => findItems({ query, category: 'all', tier: 'all' })[0]?.id;
    expect(first('верстак')).toBe('workbench1');
    expect(first('люк')).toBe('floor.ladder.hatch');
    expect(first('вогнемет')).toBe('flamethrower');
    expect(first('узі')).toBe('smg.uzi');
  });
});
