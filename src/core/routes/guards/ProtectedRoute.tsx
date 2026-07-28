import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuthStore } from '@/core/store/authStore';
import { useMe } from '@/modules/auth/hooks/useMe';
import { FullScreenLoader } from '@/components/shared/FullScreenLoader';
import { ROUTES } from '../paths';

export const ProtectedRoute = (): React.JSX.Element => {
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const { isLoading: isVerifyingSession } = useMe();

  // 1. Zustand todavia no leyo localStorage: no sabemos si hay sesion.
  if (!hasHydrated) return <FullScreenLoader />;

  // 2. No hay sesion: al login, recordando a donde queria ir.
  if (!isAuthenticated) {
    return (
      <Navigate to={ROUTES.LOGIN} state={{ from: location.pathname }} replace />
    );
  }

  // 3. Hay sesion persistida, pero el servidor aun no la confirmo.
  //    Renderizar aqui mostraria el menu con un rol posiblemente falso.
  if (isVerifyingSession) return <FullScreenLoader />;

  return <Outlet />;
};
