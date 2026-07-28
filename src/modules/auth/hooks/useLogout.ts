import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { useAuthStore } from '@/core/store/authStore';
import { ROUTES } from '@/core/routes/paths';
import { authService } from '../services/auth.service';

export const useLogout = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);

  return useMutation({
    mutationFn: authService.logout,
    // El estado local se limpia pase lo que pase: la cookie httpOnly la borra
    // el servidor y no hay token que retener en el cliente.
    onSettled: () => {
      logout();
      queryClient.clear();
      navigate(ROUTES.LOGIN, { replace: true });
    },
    onError: () => {
      toast.error('No se pudo cerrar sesion en el servidor');
    },
  });
};
