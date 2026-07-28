import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { toast } from 'sonner';
import type { ApiError } from '@/core/api/types';
import { assignmentsService } from '../services/assignments.service';
import type { GetAssignmentsParams } from '../types/assignments.types';

export const useGetAssignments = (params: GetAssignmentsParams = {}) =>
  useQuery({
    queryKey: ['assignments', params],
    queryFn: () => assignmentsService.getAssignments(params),
    placeholderData: keepPreviousData, // Evita el flash de tabla vacia al paginar.
  });

export const useAssignCredits = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: assignmentsService.assignCredits,
    onSuccess: (result) => {
      // La asignacion cambia el campo assignment de los creditos listados.
      void queryClient.invalidateQueries({ queryKey: ['credits'] });
      void queryClient.invalidateQueries({ queryKey: ['assignments'] });
      toast.success(
        `${result.assigned} crédito(s) asignado(s) a ${result.advisor}`
      );
    },
    onError: (error: AxiosError<ApiError>) => {
      toast.error(
        error.response?.data?.message ?? 'Error al asignar los créditos'
      );
    },
  });
};
