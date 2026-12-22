import { getItem, type Amount, type Item, type Recipe } from './gameData';

/** Low grade fuel is usually refined from crude oil, so it is not broken down into animal fat and cloth. */
const KEEP_AS_IS = new Set(['lowgradefuel']);

export type Totals = Map<string, number>;

function add(totals: Totals, id: string, quantity: number) {
  totals.set(id, (totals.get(id) ?? 0) + quantity);
}

function addRaw(totals: Totals, id: string, quantity: number, depth: number) {
  const item = getItem(id);
  // Components are looted rather than crafted, so they stay in the list as they are.
  if (!item?.craft || item.category === 'component' || KEEP_AS_IS.has(id) || depth > 8) {
    add(totals, id, quantity);
    return;
  }
  const crafts = quantity / item.craft.makes;
  for (const [ingredient, perCraft] of item.craft.ingredients) {
    addRaw(totals, ingredient, perCraft * crafts, depth + 1);
  }
}

/** Everything needed for the ingredients, broken down to resources and components. */
export function rawCost(ingredients: readonly Amount[], crafts = 1): Totals {
  const totals: Totals = new Map();
  for (const [id, quantity] of ingredients) addRaw(totals, id, quantity * crafts, 0);
  return totals;
}

export interface CraftPlan {
  crafts: number;
  made: number;
  seconds: number;
  ingredients: Totals;
  raw: Totals;
}

/** Some recipes make several items at once, so the number of crafts is rounded up. */
export function planCraft(recipe: Recipe, wanted: number): CraftPlan {
  const crafts = Math.ceil(wanted / recipe.makes);
  return {
    crafts,
    made: crafts * recipe.makes,
    seconds: crafts * recipe.seconds,
    ingredients: new Map(recipe.ingredients.map(([id, quantity]) => [id, quantity * crafts])),
    raw: rawCost(recipe.ingredients, crafts),
  };
}

/** Average result of recycling, with chances included. */
export function recycleYield(item: Item, quantity: number): Totals {
  const totals: Totals = new Map();
  for (const [id, amount, chance] of item.recycle ?? []) add(totals, id, (amount * chance * quantity) / 100);
  return totals;
}

const ORDER = [
  'sulfur',
  'charcoal',
  'metal.fragments',
  'metal.refined',
  'lowgradefuel',
  'cloth',
  'techparts',
  'metalpipe',
  'rope',
  'wood',
  'stones',
  'scrap',
];

/** Puts the resources players look for first at the front. */
export function sortTotals(totals: Totals): Amount[] {
  const rank = (id: string) => {
    const index = ORDER.indexOf(id);
    return index < 0 ? ORDER.length : index;
  };
  return [...totals].sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b));
}
