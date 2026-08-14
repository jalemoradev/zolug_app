import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ROUTES } from '@/core/routes/paths';
import { ProtectedRoute } from '@/core/routes/guards/ProtectedRoute';
import { PublicOnlyRoute } from '@/core/routes/guards/PublicOnlyRoute';
import { AuthLayout } from '@/layouts/AuthLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { LoginScreen } from '@/modules/auth/screens/LoginScreen';
import { DashboardScreen } from '@/modules/dashboard/screens/DashboardScreen';

export const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [{ path: ROUTES.login, element: <LoginScreen /> }],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [{ path: ROUTES.dashboard, element: <DashboardScreen /> }],
      },
    ],
  },
  { path: '/', element: <Navigate to={ROUTES.dashboard} replace /> },
  { path: '*', element: <Navigate to={ROUTES.dashboard} replace /> },
]);
