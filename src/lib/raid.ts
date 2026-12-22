import { z } from 'zod';
import raidText from '@/data/raid.json?raw';
import { planCraft, type Totals } from './crafting';
import { getItem } from './gameData';
import { createStore } from './storage';

export const TARGET_GROUPS = ['doors', 'walls', 'inside'] as const;
export type TargetGroup = (typeof TARGET_GROUPS)[number];

type DamageType = 'explosion' | 'blunt' | 'stab' | 'bullet';

export interface Explosive {
  id: string;
  damage: Partial<Record<DamageType, number>>;
}
export interface RaidTarget {
  id: string;
  group: TargetGroup;
  health: number;
  /** The share of each damage type that gets through its protection. */
  takes: Partial<Record<DamageType, number>>;
}

const data = JSON.parse(raidText) as { explosives: Explosive[]; targets: RaidTarget[] };
export const { explosives, targets } = data;

const targetsById = new Map(targets.map((target) => [target.id, target]));
export const isRaidTarget = (id: string) => targetsById.has(id);

export function damageTo(target: RaidTarget, explosive: Explosive): number {
  return (Object.entries(explosive.damage) as [DamageType, number][]).reduce(
    (sum, [type, amount]) => sum + amount * (target.takes[type] ?? 0),
    0,
  );
}

/** How many it takes to destroy one undamaged target from its hard side. */
export function neededFor(target: RaidTarget, explosive: Explosive): number {
  return Math.ceil(target.health / damageTo(target, explosive) - 1e-6);
}

/** Crafting happens in whole batches, so an odd number of 5.56 rounds costs as much as the next even one. */
function rawFor(explosiveId: string, count: number): Totals {
  const recipe = getItem(explosiveId)?.craft;
  return recipe && count > 0 ? planCraft(recipe, count).raw : new Map<string, number>();
}
export const sulfurFor = (explosiveId: string, count: number) =>
  Math.round(rawFor(explosiveId, count).get('sulfur') ?? 0);

const entrySchema = z.object({
  id: z.string(),
  count: z.int().min(1).max(999),
  /** The chosen explosive, or null for whichever is cheapest. */
  using: z.string().nullable().default(null),
});
export type RaidEntry = z.output<typeof entrySchema>;

export const raidStore = createStore('raid', z.array(entrySchema).max(200), []);

export function changeCount(entries: RaidEntry[], id: string, by: number): RaidEntry[] {
  const known = entries.some((entry) => entry.id === id);
  const next = known ? entries : [...entries, { id, count: 0, using: null }];
  return next
    .map((entry) => (entry.id === id ? { ...entry, count: Math.min(999, entry.count + by) } : entry))
    .filter((entry) => entry.count > 0);
}

export interface RaidOption {
  explosive: Explosive;
  count: number;
  sulfur: number;
}
export interface RaidLine {
  entry: RaidEntry;
  options: RaidOption[];
  chosen: RaidOption;
}
export interface RaidPlan {
  lines: RaidLine[];
  carry: [id: string, count: number][];
  raw: Totals;
  sulfur: number;
}

const cheaper = (a: RaidOption, b: RaidOption) => (b.sulfur < a.sulfur ? b : a);

export function planRaid(entries: readonly RaidEntry[]): RaidPlan {
  const lines = entries.flatMap((entry): RaidLine[] => {
    const target = targetsById.get(entry.id);
    if (!target) return [];
    const options = explosives.map((explosive) => {
      const count = neededFor(target, explosive) * entry.count;
      return { explosive, count, sulfur: sulfurFor(explosive.id, count) };
    });
    const chosen = options.find((option) => option.explosive.id === entry.using) ?? options.reduce(cheaper);
    return [{ entry, options, chosen }];
  });

  const carry = explosives
    .map(({ id }): [string, number] => [
      id,
      lines.reduce((sum, { chosen }) => sum + (chosen.explosive.id === id ? chosen.count : 0), 0),
    ])
    .filter(([, count]) => count > 0);

  const raw: Totals = new Map();
  for (const [id, count] of carry) {
    for (const [resource, amount] of rawFor(id, count)) raw.set(resource, (raw.get(resource) ?? 0) + amount);
  }
  return { lines, carry, raw, sulfur: Math.round(raw.get('sulfur') ?? 0) };
}
