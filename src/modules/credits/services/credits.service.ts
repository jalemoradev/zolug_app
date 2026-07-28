import { api } from '@/core/api/api';
import type { ApiResponse, PaginatedData } from '@/core/api/types';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@/core/config/constants';
import type { ClientDetail } from '@/modules/clients/types/clients.types';
import type {
  CreateCreditPayload,
  Credit,
  GetCreditsParams,
} from '../types/credits.types';

const getCredits = async (
  params: GetCreditsParams = {}
): Promise<PaginatedData<Credit>> => {
  const { data } = await api.get<ApiResponse<PaginatedData<Credit>>>(
    '/credits',
    {
      params: {
        page: params.page ?? DEFAULT_PAGE,
        limit: params.limit ?? DEFAULT_PAGE_SIZE,
        ...(params.search ? { search: params.search } : {}),
        ...(params.advisor ? { advisor: params.advisor } : {}),
        ...(params.unassigned ? { unassigned: true } : {}),
      },
    }
  );

  if (!data.data) {
    throw new Error('Respuesta de /credits sin datos');
  }
  return data.data;
};

const getCreditByOperation = async (operation: string): Promise<Credit> => {
  const { data } = await api.get<ApiResponse<Credit>>(`/credits/${operation}`);
  if (!data.data) {
    throw new Error('Crédito no encontrado');
  }
  return data.data;
};

// Perfil completo del titular del crédito. Misma forma que GET /clients/:id.
const getCreditClient = async (operation: string): Promise<ClientDetail> => {
  const { data } = await api.get<ApiResponse<ClientDetail>>(
    `/credits/${operation}/client`
  );
  if (!data.data) {
    throw new Error('Cliente del crédito no encontrado');
  }
  return data.data;
};

const createCredit = async (payload: CreateCreditPayload): Promise<Credit> => {
  const { data } = await api.post<ApiResponse<Credit>>('/credits', payload);
  if (!data.data) {
    throw new Error('Respuesta de creación de crédito sin datos');
  }
  return data.data;
};

export const creditsService = {
  getCredits,
  getCreditByOperation,
  getCreditClient,
  createCredit,
};
