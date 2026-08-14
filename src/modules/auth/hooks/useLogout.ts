import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/modules/auth/services/auth.service';
import { useAuthStore } from '@/core/store/authStore';
import { ROUTES } from '@/core/routes/paths';

export function useLogout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logout = useAuthStore((s) => s.logout);

  return useMutation({
    mutationFn: () => authService.logout(),
    // onSettled: se limpia el estado local pase lo que pase con la petición.
    onSettled: () => {
      logout();
      queryClient.clear();
      navigate(ROUTES.login, { replace: true });
    },
  });
}
