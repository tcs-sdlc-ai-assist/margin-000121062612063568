import { createBrowserRouter, RouterProvider, Navigate, Outlet } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { LibraryPage } from './pages/LibraryPage';
import { BookDetailPage } from './pages/BookDetailPage';
import { StatsPage } from './pages/StatsPage';
import { GoalsPage } from './pages/GoalsPage';
import { SettingsPage } from './pages/SettingsPage';
import { ImportPage } from './pages/ImportPage';
import { useAuthStore } from './stores/authStore';

/**
 * Route guard that redirects unauthenticated users to /login.
 * Reads the token from the Zustand auth store.
 */
function ProtectedRoute() {
  const token = useAuthStore((state) => state.token);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

/**
 * Application router defined at module level to avoid re-creation on every render.
 * Login and Register are public routes (no Layout wrapper).
 * All other routes are protected and wrapped in the Layout component.
 */
const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/library" replace />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <Layout />,
        children: [
          {
            path: '/library',
            element: <LibraryPage />,
          },
          {
            path: '/library/:entryId',
            element: <BookDetailPage />,
          },
          {
            path: '/stats',
            element: <StatsPage />,
          },
          {
            path: '/goals',
            element: <GoalsPage />,
          },
          {
            path: '/settings',
            element: <SettingsPage />,
          },
          {
            path: '/import',
            element: <ImportPage />,
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/library" replace />,
  },
]);

/**
 * Root application component.
 * Renders the RouterProvider with the module-level router.
 */
export function App() {
  return <RouterProvider router={router} />;
}
