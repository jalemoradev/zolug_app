import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/core/store/authStore';
import { useMe } from '@/modules/auth/hooks/useMe';
import { ROUTES } from '@/core/routes/paths';
import { FullScreenLoader } from '@/components/shared/FullScreenLoader';

/**
 * Rama protegida. Espera a que el store hidrate (evita parpadeo), exige sesión,
 * y mientras el servidor confirma /auth/me muestra loader — así no se renderiza
 * el dashboard con un rol viejo del localStorage.
 */
export function ProtectedRoute() {
  const location = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const { isLoading, isError } = useMe();

  if (!hasHydrated) return <FullScreenLoader />;
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.login} replace state={{ from: location.pathname }} />;
  }
  if (isLoading) return <FullScreenLoader />;
  if (isError) return <Navigate to={ROUTES.login} replace />;

  return <Outlet />;
}
