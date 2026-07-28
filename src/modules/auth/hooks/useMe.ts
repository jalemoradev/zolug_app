import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/core/store/authStore';
import { ME_STALE_TIME_MS } from '@/core/config/constants';
import { authService } from '../services/auth.service';

export const useMe = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: authService.me,
    enabled: isAuthenticated, // No dispara en /login
    retry: false,
    staleTime: ME_STALE_TIME_MS,
    gcTime: 0, // El cache muere al hacer logout
  });
};
