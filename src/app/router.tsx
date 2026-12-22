import { createHashRouter, Navigate, useParams, type RouteObject } from 'react-router';
import { InfoPage } from '@/features/info/InfoPage';
import { MovingPage } from '@/features/MovingPage';
import { ErrorPage } from './ErrorPage';
import { Layout } from './Layout';
import { LoadingPage } from './LoadingPage';
import { NotFoundPage } from './NotFoundPage';
import { SECTIONS } from './sections';

/** Links shared from the old version looked like `#/item/rifle.ak`. */
function OldItemLink() {
  const { id = '' } = useParams();
  return <Navigate to={`/items/${encodeURIComponent(id)}`} replace />;
}

/** Item data is large, so it loads only when a section that needs it is opened. */
const loadItems = () => import('@/features/items/routes');

const moved = new Set(['items', 'info']);

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <LoadingPage />,
    children: [
      {
        // keeps the navigation on screen when a single page crashes
        errorElement: <ErrorPage />,
        children: [
          { index: true, element: <Navigate to="/items" replace /> },
          {
            path: 'items',
            lazy: async () => ({ Component: (await loadItems()).ItemsPage }),
            children: [
              { index: true, lazy: async () => ({ Component: (await loadItems()).EmptyItem }) },
              { path: ':id', lazy: async () => ({ Component: (await loadItems()).ItemDetail }) },
            ],
          },
          {
            path: 'loot',
            lazy: async () => ({ Component: (await loadItems()).LootPage }),
            children: [
              { index: true, lazy: async () => ({ Component: (await loadItems()).EmptySource }) },
              { path: ':id', lazy: async () => ({ Component: (await loadItems()).LootDetail }) },
            ],
          },
          { path: 'item/:id', element: <OldItemLink /> },
          { path: 'info', element: <InfoPage /> },
          ...SECTIONS.filter((section) => !moved.has(section)).map((section) => ({
            path: section,
            element: <MovingPage section={section} />,
          })),
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];

/** Hash addresses work both on the website and in the offline file opened from disk. */
export const createAppRouter = () => createHashRouter(routes);
