import { flushSync } from 'react-dom';
import { z } from 'zod';
import { createStore } from './storage';
import { useStore } from './useStore';

export const THEMES = ['dark', 'light'] as const;
export type Theme = (typeof THEMES)[number];

/** Everyone starts in the dark theme, because the app usually sits next to a dark game. */
const themeStore = createStore('theme', z.enum(THEMES), 'dark');

/** A script in index.html does the same before the first paint, so a saved light theme never flashes dark. */
function apply() {
  const theme = themeStore.get();
  document.documentElement.dataset.theme = theme;
  const bar = getComputedStyle(document.documentElement).getPropertyValue('--ground').trim();
  if (bar) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bar);
}

export function startTheme() {
  apply();
  return themeStore.subscribe(apply);
}

/** Switches the theme. The new one spreads in a circle from the given point. */
function changeTheme(theme: Theme, x: number, y: number) {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || !('startViewTransition' in document)) {
    themeStore.set(theme);
    return;
  }
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.style.setProperty('--from-x', `${String(x)}px`);
  root.style.setProperty('--from-y', `${String(y)}px`);
  root.style.setProperty('--reach', `${String(radius)}px`);
  root.classList.add('theme-change');
  void document
    .startViewTransition(() => {
      flushSync(() => {
        themeStore.set(theme);
      });
    })
    .finished.finally(() => {
      root.classList.remove('theme-change');
    });
}

export function useTheme() {
  const [theme] = useStore(themeStore);
  return { theme, changeTheme };
}
