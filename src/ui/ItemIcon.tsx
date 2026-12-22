import { Suspense, use } from 'react';
import styles from './ItemIcon.module.css';

let request: Promise<Partial<Record<string, string>>> | undefined;

/** Drawings load separately, so that text appears first. */
function loadIcons() {
  request ??= import('@/data/icons.json?raw').then(
    (module) => JSON.parse(module.default) as Partial<Record<string, string>>,
    () => ({}),
  );
  return request;
}

function Drawing({ id }: { id: string }) {
  const shapes = use(loadIcons())[id];
  if (!shapes) return null;
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g stroke="#141716" stroke-width="1.4" ' +
    `stroke-linejoin="round" stroke-linecap="round">${shapes}</g></svg>`;
  return <img src={`data:image/svg+xml,${encodeURIComponent(svg)}`} alt="" loading="lazy" />;
}

export function ItemIcon({
  id,
  size = 'small',
}: {
  id: string;
  size?: 'tiny' | 'small' | 'medium' | 'large';
}) {
  return (
    <span className={`${styles.icon} ${styles[size]}`}>
      <Suspense>
        <Drawing id={id} />
      </Suspense>
    </span>
  );
}
