import { Navigate, Outlet } from 'react-router-dom';
import { useMe } from '@/modules/auth/hooks/useMe';
import { ROUTES } from '@/core/routes/paths';
import { FullScreenLoader } from '@/components/shared/FullScreenLoader';

/**
 * Guard por rol. El rol sale SIEMPRE de /auth/me (servidor), nunca de
 * localStorage. Si no coincide con los permitidos, redirige al dashboard.
 */
export function RoleRoute({ allowed }: { allowed: string[] }) {
  const { data: user, isLoading } = useMe();
  if (isLoading) return <FullScreenLoader />;
  if (!user || !allowed.includes(user.roleCode)) {
    return <Navigate to={ROUTES.dashboard} replace />;
  }
  return <Outlet />;
}
