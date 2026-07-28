import { Navigate, Outlet } from 'react-router';
import { useMe } from '@/modules/auth/hooks/useMe';
import { ROUTES } from '../paths';
import type { UserType } from '@/modules/auth/types/auth.types';

interface RoleRouteProps {
  allowed: readonly UserType[];
}

export const RoleRoute = ({ allowed }: RoleRouteProps): React.JSX.Element => {
  const { data: currentUser } = useMe();

  // El rol SIEMPRE sale de useMe (servidor), NUNCA del localStorage.
  if (!currentUser || !allowed.includes(currentUser.userType)) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return <Outlet />;
};
