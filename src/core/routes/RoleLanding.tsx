import { Navigate } from 'react-router';
import { useMe } from '@/modules/auth/hooks/useMe';
import { FullScreenLoader } from '@/components/shared/FullScreenLoader';
import { ROUTES } from './paths';

/**
 * Índice del dashboard: redirige según el rol del usuario autenticado.
 * ADVISOR aterriza en Gestión; los roles administrativos en Clientes.
 */
export const RoleLanding = (): React.JSX.Element => {
  const { data: currentUser } = useMe();

  if (!currentUser) return <FullScreenLoader />;

  if (currentUser.userType === 'ADVISOR') {
    return <Navigate to={ROUTES.MANAGEMENT} replace />;
  }

  if (
    currentUser.userType === 'SUPER' ||
    currentUser.userType === 'ADMINISTRATOR' ||
    currentUser.userType === 'COORDINATOR'
  ) {
    return <Navigate to={ROUTES.CLIENTS} replace />;
  }

  // Reason: LAWYER y LAWYER_ASSISTANT aún no tienen módulo propio. Redirigirlos
  // a Clientes (ya restringido) crearía un bucle infinito con RoleRoute, que
  // devuelve a DASHBOARD. Se muestra un estado neutro hasta que exista su módulo.
  return (
    <div className="flex h-full min-h-[50vh] items-center justify-center p-6">
      <p className="text-sm text-muted-foreground">
        Tu rol aún no tiene módulos habilitados.
      </p>
    </div>
  );
};
