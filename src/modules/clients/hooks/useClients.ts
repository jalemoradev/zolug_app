import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { toast } from 'sonner';
import type { ApiError } from '@/core/api/types';
import { clientsService } from '../services/clients.service';
import type { GetClientsParams } from '../types/clients.types';

export const useGetClients = (params: GetClientsParams = {}) =>
  useQuery({
    queryKey: ['clients', params],
    queryFn: () => clientsService.getClients(params),
    placeholderData: keepPreviousData, // Evita el flash de tabla vacia al paginar.
  });

export const useGetClient = (clientId: string) =>
  useQuery({
    queryKey: ['clients', clientId],
    queryFn: () => clientsService.getClientById(clientId),
    enabled: Boolean(clientId),
  });

const CLIENT_TEMPLATE_FILENAME = 'plantilla-clientes.xlsx';

export const useDownloadClientTemplate = () =>
  useMutation({
    mutationFn: clientsService.downloadTemplate,
    onSuccess: (blob) => {
      // Dispara la descarga en el navegador con un anchor temporal.
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = CLIENT_TEMPLATE_FILENAME;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
      toast.success('Plantilla descargada');
    },
    onError: (error: AxiosError<ApiError>) => {
      toast.error(
        error.response?.data?.message ?? 'No se pudo descargar la plantilla'
      );
    },
  });

export const useCreateClient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: clientsService.createClient,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['clients'] });
      toast.success('Cliente creado exitosamente');
    },
    onError: (error: AxiosError<ApiError>) => {
      toast.error(error.response?.data?.message ?? 'Error al crear el cliente');
    },
  });
};
