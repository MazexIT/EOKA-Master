import type { ReactNode } from 'react';
import type { Section } from '@/app/sections';

const paths: Record<Section | 'more' | 'search', ReactNode> = {
  items: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="1" />
      <path d="M3.5 5.5l17 13M3.5 12h17" />
    </>
  ),
  raid: (
    <>
      <path d="M12 2.8l1.9 4.6 4.9-1.1-2.6 4.3 3.9 3-4.9.6.2 5-3.4-3.6-3.4 3.6.2-5-4.9-.6 3.9-3-2.6-4.3 4.9 1.1z" />
    </>
  ),
  build: (
    <>
      <rect x="3" y="5" width="18" height="14" />
      <path d="M3 9.7h18M3 14.3h18M9 5v4.7M15 9.7v4.6M9 14.3V19" />
    </>
  ),
  bases: (
    <>
      <path d="M3 10.5L12 4l9 6.5V20H3z" />
      <path d="M9 20v-6h6v6" />
    </>
  ),
  power: (
    <>
      <path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z" />
    </>
  ),
  map: (
    <>
      <path d="M9 4L3 6.5v13.5L9 17.5l6 2.5 6-2.5V4l-6 2.5z" />
      <path d="M9 4v13.5M15 6.5V20" />
    </>
  ),
  binds: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M7 14h10" />
    </>
  ),
  monuments: (
    <>
      <path d="M3 20h18M5 20V11l4-3v12M9 20V6l6-3v17M15 20v-9l4 2v7" />
      <path d="M11 8h2M11 11h2M11 14h2" />
    </>
  ),
  tools: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h4" />
    </>
  ),
  info: (
    <>
      <path d="M5 4.5h10.5a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z" />
      <path d="M5 17a3 3 0 0 1 3-3h10.5" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21" />
    </>
  ),
  more: (
    <>
      <circle cx="5.5" cy="12" r="1.4" />
      <circle cx="12" cy="12" r="1.4" />
      <circle cx="18.5" cy="12" r="1.4" />
    </>
  ),
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
