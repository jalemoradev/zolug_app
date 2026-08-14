import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/modules/auth/services/auth.service';
import { useAuthStore } from '@/core/store/authStore';
import { ROUTES } from '@/core/routes/paths';
import type { LoginInput } from '@/modules/auth/types/auth.types';

export function useLogin() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);

  return useMutation({
    mutationFn: (input: LoginInput) => authService.login(input),
    onSuccess: (user) => {
      setSession(user);
      navigate(ROUTES.dashboard, { replace: true });
    },
  });
}
