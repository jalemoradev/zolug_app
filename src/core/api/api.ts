import axios from 'axios';
import { env } from '@/core/config/env';
import { useAuthStore } from '@/core/store/authStore';
import { ROUTES } from '@/core/routes/paths';
import { mockAdapter } from './mock/mockAdapter';

export const api = axios.create({
  baseURL: env.API_URL,
  withCredentials: true, // Envia la cookie httpOnly zolug-auth
  headers: { 'Content-Type': 'application/json' },
  timeout: 20_000, // evita cuelgues indefinidos si el backend no responde
});

// Modo mock (dev): reemplaza el transporte por datos de prueba. Sin red.
if (env.USE_MOCKS) {
  api.defaults.adapter = mockAdapter;
}

// No hay interceptor de REQUEST para el token: la cookie la manda el navegador.

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error);
    }

    const requestUrl: string = error.config?.url ?? '';
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/logout');

    if (error.response?.status === 401 && !isAuthEndpoint) {
      useAuthStore.getState().logout();
      window.location.href = ROUTES.LOGIN; // Recarga dura: limpia todo el cache
    }

    return Promise.reject(error);
  }
);
