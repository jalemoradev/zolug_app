import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'sonner';
import { useAuthStore } from '@/core/store/authStore';
import type { ApiError } from '@/core/api/types';
import { authService } from '../services/auth.service';

export const useLogin = () => {
  const queryClient = useQueryClient();
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation({
    mutationFn: authService.login,
    onSuccess: (user) => {
      setAuth(user);
      queryClient.setQueryData(['auth', 'me'], user);
    },
    onError: (error: AxiosError<ApiError>) => {
      toast.error(
        error.response?.data?.message ?? 'Usuario o contrasena incorrectos'
      );
    },
  });
};
