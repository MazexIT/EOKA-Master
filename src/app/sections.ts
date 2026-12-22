export const SECTIONS = [
  'items',
  'raid',
  'build',
  'bases',
  'monuments',
  'tools',
  'power',
  'map',
  'binds',
  'info',
] as const;

export type Section = (typeof SECTIONS)[number];

/** These fit in the phone's bottom bar; the rest open from "More". */
export const PRIMARY_SECTIONS: readonly Section[] = ['items', 'raid', 'build', 'binds'];
