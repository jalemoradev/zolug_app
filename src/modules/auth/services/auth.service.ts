import { api } from '@/core/api/api';
import type { ApiResponse } from '@/core/api/types';
import type { AuthUser, LoginCredentials } from '../types/auth.types';

const login = async (credentials: LoginCredentials): Promise<AuthUser> => {
  // El login anida el usuario en data.user (a diferencia de /auth/me).
  const { data } = await api.post<ApiResponse<{ user: AuthUser }>>(
    '/auth/login',
    credentials
  );
  if (!data.data?.user) {
    throw new Error('Respuesta de login sin datos de usuario');
  }
  return data.data.user;
};

const logout = async (): Promise<void> => {
  await api.post<ApiResponse<null>>('/auth/logout');
};

const me = async (): Promise<AuthUser> => {
  const { data } = await api.get<ApiResponse<AuthUser>>('/auth/me');
  if (!data.data) {
    throw new Error('Sesion invalida: /auth/me sin datos');
  }
  return data.data;
};

export const authService = { login, logout, me };
