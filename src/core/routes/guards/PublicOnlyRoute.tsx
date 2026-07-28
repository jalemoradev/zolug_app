import { Navigate, Outlet } from 'react-router';
import { useAuthStore } from '@/core/store/authStore';
import { FullScreenLoader } from '@/components/shared/FullScreenLoader';
import { ROUTES } from '../paths';

export const PublicOnlyRoute = (): React.JSX.Element => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);

  // Esperamos a la hidratacion para no parpadear el login a un usuario logueado.
  if (!hasHydrated) return <FullScreenLoader />;

  // Ya hay sesion: no tiene sentido ver /login.
  if (isAuthenticated) return <Navigate to={ROUTES.DASHBOARD} replace />;

  return <Outlet />;
};
