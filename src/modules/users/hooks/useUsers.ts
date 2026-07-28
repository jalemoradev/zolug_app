import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { toast } from 'sonner';
import type { ApiError } from '@/core/api/types';
import { usersService } from '../services/users.service';
import type { GetUsersParams } from '../types/users.types';

export const useGetUsers = (params: GetUsersParams = {}) =>
  useQuery({
    queryKey: ['users', params],
    queryFn: () => usersService.getUsers(params),
  });

export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: usersService.createUser,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Usuario creado exitosamente');
    },
    onError: (error: AxiosError<ApiError>) => {
      toast.error(error.response?.data?.message ?? 'Error al crear el usuario');
    },
  });
};
