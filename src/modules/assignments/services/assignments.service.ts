import { api } from '@/core/api/api';
import type { ApiResponse, PaginatedData } from '@/core/api/types';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@/core/config/constants';
import type {
  AssignCreditsPayload,
  Assignment,
  AssignResult,
  GetAssignmentsParams,
} from '../types/assignments.types';

const getAssignments = async (
  params: GetAssignmentsParams = {}
): Promise<PaginatedData<Assignment>> => {
  const { data } = await api.get<ApiResponse<PaginatedData<Assignment>>>(
    '/assignments',
    {
      params: {
        page: params.page ?? DEFAULT_PAGE,
        limit: params.limit ?? DEFAULT_PAGE_SIZE,
        ...(params.advisor ? { advisor: params.advisor } : {}),
      },
    }
  );

  if (!data.data) {
    throw new Error('Respuesta de /assignments sin datos');
  }
  return data.data;
};

const assignCredits = async (
  payload: AssignCreditsPayload
): Promise<AssignResult> => {
  const { data } = await api.post<ApiResponse<AssignResult>>(
    '/assignments',
    payload
  );
  if (!data.data) {
    throw new Error('Respuesta de asignación sin datos');
  }
  return data.data;
};

export const assignmentsService = { getAssignments, assignCredits };
