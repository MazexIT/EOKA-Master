import { describe, expect, it } from 'vitest';
import { getItem } from './gameData';
import { changeCount, explosives, neededFor, planRaid, sulfurFor, targets, type RaidEntry } from './raid';

/** Counts published for the 20 December 2026 build, in the order: explosive 5.56, satchel, C4, rocket. */
const PUBLISHED: Record<string, number[]> = {
  'door.hinged.wood': [18, 2, 1, 1],
  'door.hinged.metal': [63, 4, 1, 2],
  'wall.frame.garagedoor': [150, 9, 2, 3],
  'door.hinged.toptier': [250, 15, 3, 5],
  'wall.wood': [48, 3, 1, 2],
  'wall.stone': [182, 10, 2, 4],
  'wall.metal': [400, 23, 4, 8],
  'wall.armored': [800, 46, 8, 15],
  'cupboard.tool': [9, 1, 1, 1],
  autoturret: [100, 4, 2, 4],
  samsite: [200, 4, 2, 4],
};
const entry = (id: string, count = 1, using: string | null = null): RaidEntry => ({ id, count, using });

describe('raid', () => {
  it.each(Object.entries(PUBLISHED))('calculates the published counts for %s', (id, counts) => {
    const target = targets.find((one) => one.id === id);
    if (!target) throw new Error(id);
    expect(explosives.map((explosive) => neededFor(target, explosive))).toEqual(counts);
  });

  it('knows a recipe with sulfur for every explosive', () => {
    expect(explosives.map(({ id }) => sulfurFor(id, 2))).toEqual([50, 960, 4400, 2800]);
  });

  it('uses the cheapest explosive unless another one is chosen', () => {
    const plan = planRaid([entry('wall.stone'), entry('door.hinged.metal', 2, 'explosive.satchel')]);
    expect(plan.lines.map((line) => line.chosen.explosive.id)).toEqual([
      'explosive.timed',
      'explosive.satchel',
    ]);
    expect(plan.carry).toEqual([
      ['explosive.satchel', 8],
      ['explosive.timed', 2],
    ]);
    expect(plan.sulfur).toBe(8 * 480 + 2 * 2200);
  });

  it('crafts rounds in pairs for the whole raid, not for each target', () => {
    const plan = planRaid([entry('door.hinged.metal'), entry('floor.ladder.hatch')]);
    expect(plan.carry).toEqual([['ammo.rifle.explosive', 126]]);
    expect(plan.sulfur).toBe(3150);
  });

  it('ignores targets it does not know', () => {
    expect(planRaid([entry('nothing')])).toMatchObject({ lines: [], sulfur: 0 });
  });

  it('adds and removes targets', () => {
    const one = changeCount([], 'autoturret', 1);
    expect(one).toEqual([entry('autoturret')]);
    expect(changeCount(one, 'autoturret', -1)).toEqual([]);
  });

  it('has a name for every target that is not a building block', () => {
    expect(targets.filter(({ id }) => !getItem(id)).map(({ id }) => id)).toEqual([
      'wall.wood',
      'wall.stone',
      'wall.metal',
      'wall.armored',
    ]);
  });
});
