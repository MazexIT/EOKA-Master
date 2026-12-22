import { createHashRouter, Navigate, type RouteObject } from 'react-router';
import { InfoPage } from '@/features/info/InfoPage';
import { MovingPage } from '@/features/MovingPage';
import { ErrorPage } from './ErrorPage';
import { Layout } from './Layout';
import { NotFoundPage } from './NotFoundPage';
import { SECTIONS } from './sections';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      {
        // keeps the navigation on screen when a single page crashes
        errorElement: <ErrorPage />,
        children: [
          { index: true, element: <Navigate to="/items" replace /> },
          ...SECTIONS.map((section) => ({
            path: section,
            element: section === 'info' ? <InfoPage /> : <MovingPage section={section} />,
          })),
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];

/** Hash addresses work both on the website and in the offline file opened from disk. */
export const createAppRouter = () => createHashRouter(routes);
