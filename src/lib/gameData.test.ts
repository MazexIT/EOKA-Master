import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import iconsText from '@/data/icons.json?raw';
import { CATEGORIES, getItem, items, LOOT_KINDS, lootSources } from './gameData';

const name = z.strictObject({
  en: z.string().min(1),
  uk: z.string().min(1).optional(),
  ru: z.string().min(1).optional(),
});
const quantity = z.number().positive();
const pairs = z.array(z.tuple([z.string(), z.string()]));

const itemSchema = z.strictObject({
  id: z.string().min(1),
  gameId: z.int(),
  name,
  category: z.enum(CATEGORIES),
  aliases: z.array(z.string()).optional(),
  stack: z.int().positive().optional(),
  despawn: quantity.optional(),
  power: z
    .strictObject({
      uses: z.number().optional(),
      makes: z.number().optional(),
      capacity: z.number().optional(),
    })
    .optional(),
  craft: z
    .strictObject({
      ingredients: z.array(z.tuple([z.string(), quantity])).min(1),
      workbench: z.int().min(0).max(3),
      makes: z.int().positive(),
      seconds: z.number().nonnegative(),
    })
    .optional(),
  recycle: z.array(z.tuple([z.string(), quantity, z.number().positive().max(100)])).optional(),
  research: z
    .strictObject({
      table: quantity.optional(),
      workbench: z.union([z.literal([1, 2, 3]), z.literal('engineering')]).optional(),
      known: z.literal(true).optional(),
    })
    .optional(),
  gathered: z.array(z.tuple([z.string(), z.string(), z.string()])).optional(),
  smelting: z.array(z.tuple([z.string(), z.string(), z.number(), z.number().nullable()])).optional(),
  processes: z.array(z.tuple([z.string(), z.string(), z.string(), z.number()])).optional(),
  ammo: z.array(z.tuple([z.string(), z.string(), z.string(), z.string(), z.string()])).optional(),
  fits: z.array(z.string()).optional(),
  stats: pairs.optional(),
  protection: pairs.optional(),
  effects: pairs.optional(),
  buffs: z.array(z.array(z.string())).optional(),
});

const lootSchema = z.strictObject({
  id: z.string().min(1),
  name,
  kind: z.enum(LOOT_KINDS),
  slots: z.string().optional(),
  loot: z.array(z.tuple([z.string(), z.string(), z.number().min(0).max(100)])).min(1),
});

describe('game data files', () => {
  it('have the expected shape', () => {
    expect(z.array(itemSchema).safeParse(items).error?.issues.slice(0, 5)).toBeUndefined();
    expect(z.array(lootSchema).safeParse(lootSources).error?.issues.slice(0, 5)).toBeUndefined();
  });

  it('have unique ids', () => {
    expect(new Set(items.map((item) => item.id)).size).toBe(items.length);
    expect(new Set(items.map((item) => item.gameId)).size).toBe(items.length);
    expect(new Set(lootSources.map((source) => source.id)).size).toBe(lootSources.length);
  });

  it('refer only to items that exist', () => {
    const used = [
      ...items.flatMap((item) => [
        ...(item.craft?.ingredients ?? []).map(([id]) => id),
        ...(item.recycle ?? []).map(([id]) => id),
        ...(item.smelting ?? []).flatMap(([station, result]) => [station, result]),
        ...(item.processes ?? []).flatMap(([input, result]) => [input, result]),
        ...(item.ammo ?? []).map(([id]) => id),
        ...(item.fits ?? []),
      ]),
      ...lootSources.flatMap((source) => source.loot.map(([id]) => id)),
    ];
    expect(used.filter((id) => !getItem(id))).toEqual([]);
  });

  it('have a safe drawing for every item', () => {
    const icons = JSON.parse(iconsText) as Record<string, string>;
    expect(items.filter((item) => !icons[item.id])).toEqual([]);
    expect(Object.values(icons).filter((svg) => /<script|on\w+=|href/i.test(svg))).toEqual([]);
  });

  it('follow the November 2026 blueprint system', () => {
    expect(items.some((item) => /(basic|advanced)blueprintfragment/.test(item.id))).toBe(false);
    const bookSources = lootSources.filter((source) => source.loot.some(([id]) => id === 'blueprintbook'));
    expect(bookSources.map((source) => source.id).sort()).toEqual([
      'elite-crate',
      'locked-crate',
      'locked-crate-ghost-ship',
      'locked-crate-oil-rig',
      'underwater-labs-elite-crate',
    ]);
  });

  it('list each item once per source', () => {
    const repeated = lootSources.filter(
      (source) => new Set(source.loot.map(([id]) => id)).size !== source.loot.length,
    );
    expect(repeated.map((source) => source.id)).toEqual([]);
  });
});
