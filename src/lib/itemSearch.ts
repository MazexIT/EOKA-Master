import { getItem, items, type Category, type Item } from './gameData';

export const normalize = (text: string) =>
  text.toLowerCase().replaceAll('ё', 'е').replace(/[’ʼ`]/g, "'").trim();

const index = items.map((item) => ({
  item,
  names: [item.name.en, item.name.uk, item.name.ru, item.id]
    .filter((name) => name !== undefined)
    .map(normalize),
  aliases: (item.aliases ?? []).map(normalize),
}));

/** Lower is better, null means no match. */
function score(entry: (typeof index)[number], query: string): number | null {
  const { item, names, aliases } = entry;
  if (String(item.gameId) === query || names.includes(query) || aliases.includes(query)) return 0;
  if (names.some((name) => name.startsWith(query))) return 1;
  if (names.some((name) => [' ', '.', '('].some((before) => name.includes(before + query)))) return 2;
  if (aliases.some((alias) => alias.startsWith(query))) return 2;
  if (names.some((name) => name.includes(query))) return 3;
  if (aliases.some((alias) => alias.includes(query))) return 4;
  return null;
}

/** 0-3 is the workbench level, 'none' means the item cannot be crafted. */
export const TIERS = [0, 1, 2, 3, 'none'] as const;
export type Tier = (typeof TIERS)[number];

export const tierOf = (item: Item): Tier => (item.craft ? (item.craft.workbench as Tier) : 'none');

/** Tiers help to compare gear; for resources or food they say nothing useful. */
const TIER_CATEGORIES: ReadonlySet<Category> = new Set([
  'weapon',
  'ammunition',
  'tool',
  'medical',
  'electrical',
  'attire',
]);
export const hasTiers = (category: Category) => TIER_CATEGORIES.has(category);

/** What players look up most opens the list. Everything else follows alphabetically. */
const FIRST = [
  'explosive.timed',
  'ammo.rocket.basic',
  'explosive.satchel',
  'ammo.rifle.explosive',
  'rifle.ak',
  'rifle.lr300',
  'smg.mp5',
  'rifle.semiauto',
  'pistol.eoka',
  'metal.facemask',
  'metal.plate.torso',
  'hazmatsuit',
  'syringe.medical',
  'autoturret',
  'workbench3',
  'furnace',
  'sulfur',
  'gunpowder',
  'metal.refined',
  'scrap',
];
const isFirst = new Set(FIRST);
const openingList = [
  ...FIRST.map(getItem).filter((item) => item !== undefined),
  ...items.filter((item) => !isFirst.has(item.id)),
];

export interface ItemFilter {
  query: string;
  category: Category | 'all';
  tier: Tier | 'all';
}

export function findItems({ query, category, tier }: ItemFilter): Item[] {
  const text = normalize(query);
  const useTiers = category !== 'all' && hasTiers(category);
  if (!text && category === 'all') return openingList;
  const pool = index.filter(
    ({ item }) =>
      (category === 'all' || item.category === category) &&
      (!useTiers || tier === 'all' || tierOf(item) === tier),
  );
  if (!text) {
    const found = pool.map(({ item }) => item);
    return useTiers ? found.sort((a, b) => TIERS.indexOf(tierOf(a)) - TIERS.indexOf(tierOf(b))) : found;
  }
  return pool
    .map((entry) => ({ item: entry.item, rank: score(entry, text) }))
    .filter((match): match is { item: Item; rank: number } => match.rank !== null)
    .sort((a, b) => a.rank - b.rank || a.item.name.en.localeCompare(b.item.name.en))
    .map(({ item }) => item);
}
