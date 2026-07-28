import { api } from '@/core/api/api';
import type { ApiResponse, PaginatedData } from '@/core/api/types';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@/core/config/constants';
import type {
  Client,
  ClientDetail,
  CreateClientPayload,
  GetClientsParams,
} from '../types/clients.types';

const getClients = async (
  params: GetClientsParams = {}
): Promise<PaginatedData<Client>> => {
  const { data } = await api.get<ApiResponse<PaginatedData<Client>>>(
    '/clients',
    {
      params: {
        page: params.page ?? DEFAULT_PAGE,
        limit: params.limit ?? DEFAULT_PAGE_SIZE,
        ...(params.search ? { search: params.search } : {}),
      },
    }
  );

  if (!data.data) {
    throw new Error('Respuesta de /clients sin datos');
  }
  return data.data;
};

const getClientById = async (clientId: string): Promise<ClientDetail> => {
  const { data } = await api.get<ApiResponse<ClientDetail>>(
    `/clients/${clientId}`
  );
  if (!data.data) {
    throw new Error('Cliente no encontrado');
  }
  return data.data;
};

const createClient = async (
  payload: CreateClientPayload
): Promise<ClientDetail> => {
  const { data } = await api.post<ApiResponse<ClientDetail>>(
    '/clients',
    payload
  );
  if (!data.data) {
    throw new Error('Respuesta de creación de cliente sin datos');
  }
  return data.data;
};

// Descarga la plantilla .xlsx de carga masiva (blob binario). El backend la
// restringe a COORDINATOR; ocultar el botón es solo UX.
const downloadTemplate = async (): Promise<Blob> => {
  const { data } = await api.get<Blob>('/clients/template', {
    responseType: 'blob',
  });
  return data;
};

export const clientsService = {
  getClients,
  getClientById,
  createClient,
  downloadTemplate,
};
