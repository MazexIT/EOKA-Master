import itemsText from '@/data/items.json?raw';
import lootText from '@/data/loot.json?raw';
import type { LocalName } from '@/i18n';

export const CATEGORIES = [
  'resources',
  'component',
  'weapon',
  'ammunition',
  'tool',
  'medical',
  'construction',
  'traps',
  'items',
  'electrical',
  'attire',
  'food',
  'fun',
  'misc',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const LOOT_KINDS = ['top', 'crate', 'barrel', 'npc', 'season'] as const;
export type LootKind = (typeof LOOT_KINDS)[number];

/** [item id, quantity] */
export type Amount = [id: string, quantity: number];

export interface Recipe {
  ingredients: Amount[];
  /** 0 means it can be crafted anywhere. */
  workbench: number;
  makes: number;
  seconds: number;
}

export interface Item {
  id: string;
  gameId: number;
  name: LocalName;
  category: Category;
  aliases?: string[];
  stack?: number;
  /** Seconds until a dropped item disappears. */
  despawn?: number;
  power?: { uses?: number; makes?: number; capacity?: number };
  craft?: Recipe;
  /** [item id, quantity, chance in percent] */
  recycle?: [id: string, quantity: number, chance: number][];
  research?: { table?: number; workbench?: number | 'engineering'; known?: true };
  gathered?: [from: string, amount: string, kind: string][];
  smelting?: [station: string, result: string, seconds: number, wood: number | null][];
  processes?: [input: string, result: string, amount: string, seconds: number][];
  ammo?: [id: string, damage: string, dps: string, velocity: string, headshot: string][];
  fits?: string[];
  stats?: [label: string, value: string][];
  protection?: [label: string, value: string][];
  effects?: [label: string, value: string][];
  buffs?: string[][];
}

export interface LootSource {
  id: string;
  name: LocalName;
  kind: LootKind;
  slots?: string;
  /** [item id, amount, chance in percent] */
  loot: [id: string, amount: string, chance: number][];
}

// Read as text because TypeScript would otherwise infer a type for every line. gameData.test.ts checks the shape.
export const items = JSON.parse(itemsText) as Item[];
export const lootSources = JSON.parse(lootText) as LootSource[];

const itemsById = new Map(items.map((item) => [item.id, item]));
const sourcesById = new Map(lootSources.map((source) => [source.id, source]));

export const getItem = (id: string) => itemsById.get(id);
export const getLootSource = (id: string) => sourcesById.get(id);

export interface Drop {
  source: LootSource;
  amount: string;
  chance: number;
}

const drops = new Map<string, Drop[]>();
for (const source of lootSources) {
  for (const [id, amount, chance] of source.loot) {
    const list = drops.get(id) ?? [];
    list.push({ source, amount, chance });
    drops.set(id, list);
  }
}
for (const list of drops.values()) list.sort((a, b) => b.chance - a.chance);

const uses = new Map<string, { item: Item; quantity: number }[]>();
for (const item of items) {
  for (const [id, quantity] of item.craft?.ingredients ?? []) {
    const list = uses.get(id) ?? [];
    list.push({ item, quantity });
    uses.set(id, list);
  }
}

export const getDrops = (id: string): readonly Drop[] => drops.get(id) ?? [];
export const getUses = (id: string) => uses.get(id) ?? [];
