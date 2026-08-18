import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ROUTES } from '@/core/routes/paths';
import { ProtectedRoute } from '@/core/routes/guards/ProtectedRoute';
import { PublicOnlyRoute } from '@/core/routes/guards/PublicOnlyRoute';
import { AuthLayout } from '@/layouts/AuthLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { LoginScreen } from '@/modules/auth/screens/LoginScreen';
import { DashboardScreen } from '@/modules/dashboard/screens/DashboardScreen';
import { Listado } from '@/modules/clientes/screens/Listado';
import { Detalle } from '@/modules/clientes/screens/Detalle';
import { Busqueda } from '@/modules/buscar/screens/Busqueda';
import { Credito } from '@/modules/buscar/screens/Credito';
import { PlaceholderScreen } from '@/components/shared/PlaceholderScreen';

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
        children: [
          { path: ROUTES.dashboard, element: <DashboardScreen /> },
          { path: ROUTES.clientes, element: <Listado /> },
          { path: ROUTES.clienteDetalle, element: <Detalle /> },
          { path: ROUTES.buscar, element: <Busqueda /> },
          { path: ROUTES.buscarCredito, element: <Credito /> },
          {
            path: ROUTES.guia,
            element: (
              <PlaceholderScreen
                titulo="Guía"
                desc="Guía del sistema de diseño y los módulos."
                fuente="zolug_moc/src/modules/guia/"
              />
            ),
          },
        ],
      },
    ],
  },
  { path: '/', element: <Navigate to={ROUTES.dashboard} replace /> },
  { path: '*', element: <Navigate to={ROUTES.dashboard} replace /> },
]);
