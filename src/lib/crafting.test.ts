import { describe, expect, it } from 'vitest';
import { planCraft, rawCost, recycleYield, sortTotals } from './crafting';
import { getItem } from './gameData';

function get(id: string) {
  const item = getItem(id);
  if (!item?.craft) throw new Error(`No recipe for ${id}`);
  return { ...item, craft: item.craft };
}
const raw = (id: string, wanted = 1) => Object.fromEntries(planCraft(get(id).craft, wanted).raw);

describe('crafting', () => {
  // Well-known totals that players use when planning a raid.
  it.each([
    ['explosive.timed', 2200, 3000],
    ['ammo.rocket.basic', 1400, 1950],
    ['ammo.rocket.hv', 200, 300],
    ['ammo.rocket.fire', 300, 450],
  ])('%s costs %i sulfur and %i charcoal', (id, sulfur, charcoal) => {
    expect(raw(id)).toMatchObject({ sulfur, charcoal });
  });

  it('counts explosive 5.56 per round, although one craft makes two', () => {
    expect(raw('ammo.rifle.explosive', 2).sulfur).toBe(50);
  });

  it('rounds up to whole crafts', () => {
    const plan = planCraft(get('ammo.rocket.sam').craft, 7);
    expect(plan).toMatchObject({ crafts: 2, made: 12 });
    expect(plan.ingredients.get('gunpowder')).toBe(60);
  });

  it('keeps components and low grade fuel as they are', () => {
    const totals = rawCost([
      ['riflebody', 1],
      ['lowgradefuel', 10],
    ]);
    expect(Object.fromEntries(totals)).toEqual({ riflebody: 1, lowgradefuel: 10 });
  });

  it('adds chances to the recycling result', () => {
    // 2 springs for sure plus one more in 40 % of cases
    expect(recycleYield(get('rifle.ak'), 10).get('metalspring')).toBeCloseTo(24);
  });

  it('shows sulfur first', () => {
    expect(sortTotals(planCraft(get('explosive.timed').craft, 1).raw)[0]?.[0]).toBe('sulfur');
  });
});
