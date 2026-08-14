import { useQuery } from '@tanstack/react-query';
import { authService } from '@/modules/auth/services/auth.service';
import { useAuthStore } from '@/core/store/authStore';

export const meKeys = { me: ['auth', 'me'] as const };

/**
 * Fuente de verdad del usuario y su rol (viene del servidor). Solo corre si el
 * store dice que hay sesión; gcTime 0 para que el cache muera al cerrar sesión.
 */
export function useMe() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: meKeys.me,
    queryFn: authService.me,
    enabled: isAuthenticated,
    gcTime: 0,
    staleTime: 60_000,
  });
}
