import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { toast } from 'sonner';
import type { ApiError } from '@/core/api/types';
import { companiesService } from '../services/companies.service';

export const useGetCompany = () =>
  useQuery({
    queryKey: ['company'],
    queryFn: companiesService.getCompany,
  });

export const useCreateCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: companiesService.createCompany,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['company'] });
      toast.success('Empresa creada exitosamente');
    },
    onError: (error: AxiosError<ApiError>) => {
      toast.error(error.response?.data?.message ?? 'Error al crear la empresa');
    },
  });
};

export const useUpdateCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: companiesService.updateCompany,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['company'] });
      toast.success('Empresa actualizada exitosamente');
    },
    onError: (error: AxiosError<ApiError>) => {
      toast.error(
        error.response?.data?.message ?? 'Error al actualizar la empresa'
      );
    },
  });
};
