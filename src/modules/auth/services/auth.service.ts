import { api } from '@/core/api/api';
import type { AuthUser, LoginInput } from '@/modules/auth/types/auth.types';

/**
 * Capa de acceso a los endpoints de auth. La cookie httpOnly la maneja el
 * navegador; aquí solo se llaman las rutas y se devuelve el usuario público.
 */
export const authService = {
  async login(input: LoginInput): Promise<AuthUser> {
    const { data } = await api.post<{ user: AuthUser }>('/auth/login', input);
    return data.user;
  },

  async me(): Promise<AuthUser> {
    const { data } = await api.get<{ user: AuthUser }>('/auth/me');
    return data.user;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },
};
