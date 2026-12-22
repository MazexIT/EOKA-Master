import { z } from 'zod';

/**
 * Share codes let friends swap raids, kits, binds and bases. A code comes from outside, so every field is
 * checked and unknown fields are dropped. The format matches the old single-file version (`RP1:`).
 */
const PREFIX = 'RP1:';
const MAX_LENGTH = 200_000;

const id = z.string().regex(/^[a-z0-9_.-]{1,64}$/i);
const quantity = z.coerce.number().int().min(1).max(9999);

const tier = z.enum(['twig', 'wood', 'stone', 'metal', 'hqm']);
const cell = z.tuple([z.int().min(-4).max(4), z.int().min(-4).max(4)]);

const raidTarget = z.object({
  k: id,
  q: quantity,
  /** Remaining health typed by the user; empty means full health. */
  hp: z.union([z.literal(''), z.coerce.number().min(0).max(100_000)]).default(''),
});

const kitItem = z.object({ s: id, q: quantity });

const bind = z
  .string()
  .trim()
  .min(1)
  .max(1000)
  // one bind is one console line
  .refine((line) => !/[\r\n]/.test(line));

const base = z.object({
  cells: z.array(cell).max(81),
  floors: z.int().min(1).max(4),
  core: tier,
  hc: z.int().min(0).max(2),
  hcT: tier,
  hcF: z.int().min(1).max(4),
  tc: z.tuple([z.int(), z.int(), z.int()]),
  door: id,
  air: z.boolean().default(false),
  bunker: z.boolean().default(false),
  shoot: z.boolean().default(false),
  tri: z.boolean().default(false),
});

const shareSchema = z.object({
  v: z.literal(1),
  raid: z.array(raidTarget).max(200).optional(),
  kit: z.array(kitItem).max(200).optional(),
  binds: z.array(bind).max(200).optional(),
  base: base.optional(),
});

export type ShareData = z.output<typeof shareSchema>;

export function encodeShare(data: Omit<ShareData, 'v'>): string {
  const bytes = new TextEncoder().encode(JSON.stringify({ v: 1, ...data }));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return PREFIX + btoa(binary);
}

/** Returns null when the code is damaged or contains anything that is not allowed. */
export function decodeShare(code: string): ShareData | null {
  const compact = code.replace(/\s+/g, '');
  if (!compact.startsWith(PREFIX) || compact.length > MAX_LENGTH) return null;
  try {
    const binary = atob(compact.slice(PREFIX.length));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const json: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    const parsed = shareSchema.safeParse(json);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
