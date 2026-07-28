import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { toast } from 'sonner';
import type { ApiError } from '@/core/api/types';
import { creditsService } from '../services/credits.service';
import type { GetCreditsParams } from '../types/credits.types';

export const useGetCredits = (params: GetCreditsParams = {}) =>
  useQuery({
    queryKey: ['credits', params],
    queryFn: () => creditsService.getCredits(params),
    placeholderData: keepPreviousData, // Evita el flash de tabla vacia al paginar.
  });

export const useGetCredit = (operation: string) =>
  useQuery({
    queryKey: ['credits', operation],
    queryFn: () => creditsService.getCreditByOperation(operation),
    enabled: Boolean(operation),
  });

export const useGetCreditClient = (operation: string) =>
  useQuery({
    queryKey: ['credits', operation, 'client'],
    queryFn: () => creditsService.getCreditClient(operation),
    enabled: Boolean(operation),
  });

export const useCreateCredit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: creditsService.createCredit,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['credits'] });
      toast.success('Crédito creado exitosamente');
    },
    onError: (error: AxiosError<ApiError>) => {
      toast.error(error.response?.data?.message ?? 'Error al crear el crédito');
    },
  });
};
