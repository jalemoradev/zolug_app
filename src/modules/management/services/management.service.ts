import { api } from '@/core/api/api';
import type { ApiResponse, PaginatedData } from '@/core/api/types';
import type {
  EndCallPayload,
  ManagementCall,
  ManagementQueue,
} from '../types/management.types';

const getQueue = async (advisor?: string): Promise<ManagementQueue> => {
  const { data } = await api.get<ApiResponse<ManagementQueue>>(
    '/management/queue',
    { params: advisor ? { advisor } : {} }
  );
  if (!data.data) {
    throw new Error('Respuesta de /management/queue sin datos');
  }
  return data.data;
};

const startCall = async (operation: string): Promise<ManagementCall> => {
  const { data } = await api.post<ApiResponse<ManagementCall>>(
    '/management/calls',
    { operation }
  );
  if (!data.data) {
    throw new Error('Respuesta de inicio de llamada sin datos');
  }
  return data.data;
};

const endCall = async (
  callId: string,
  payload: EndCallPayload
): Promise<ManagementCall> => {
  const { data } = await api.patch<ApiResponse<ManagementCall>>(
    `/management/calls/${callId}/end`,
    payload
  );
  if (!data.data) {
    throw new Error('Respuesta de fin de llamada sin datos');
  }
  return data.data;
};

// Reason: lastCall de la cola no trae el id de la llamada; el historial sí.
// Permite retomar una llamada abierta tras recargar la página (principio 5)
// sin provocar el 409 de POST /calls (y sin riesgo de crear una llamada
// nueva si la cola estuviera desactualizada).
const getOpenCall = async (
  operation: string
): Promise<ManagementCall | null> => {
  const { data } = await api.get<ApiResponse<PaginatedData<ManagementCall>>>(
    '/management/calls',
    { params: { operation, page: 1, limit: 1 } }
  );
  const latestCall = data.data?.items[0];
  return latestCall && latestCall.endedAt === null ? latestCall : null;
};

export const managementService = { getQueue, startCall, endCall, getOpenCall };
