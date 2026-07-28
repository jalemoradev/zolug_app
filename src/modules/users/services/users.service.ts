import { api } from '@/core/api/api';
import type { ApiResponse, PaginatedData } from '@/core/api/types';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@/core/config/constants';
import type {
  CreateUserPayload,
  GetUsersParams,
  User,
} from '../types/users.types';

const getUsers = async (
  params: GetUsersParams = {}
): Promise<PaginatedData<User>> => {
  const { data } = await api.get<ApiResponse<PaginatedData<User>>>('/users', {
    params: {
      page: params.page ?? DEFAULT_PAGE,
      limit: params.limit ?? DEFAULT_PAGE_SIZE,
      ...(params.search ? { search: params.search } : {}),
      ...(params.userType ? { userType: params.userType } : {}),
    },
  });

  if (!data.data) {
    throw new Error('Respuesta de /users sin datos');
  }
  return data.data;
};

const createUser = async (payload: CreateUserPayload): Promise<User> => {
  const { data } = await api.post<ApiResponse<User>>('/users', payload);
  if (!data.data) {
    throw new Error('Respuesta de creación de usuario sin datos');
  }
  return data.data;
};

export const usersService = { getUsers, createUser };
