import type { CSSProperties } from 'react';

/** Two elements with the same name glide into each other when the page changes. */
export const iconTransition = (id: string): CSSProperties => ({
  viewTransitionName: `icon-${id.replace(/[^a-z0-9]/gi, '-')}`,
});
