import axios from 'axios';
import { env } from '@/core/config/env';
import { useAuthStore } from '@/core/store/authStore';
import { ROUTES } from '@/core/routes/paths';

/**
 * Cliente axios único. `withCredentials: true` para que el navegador envíe la
 * cookie httpOnly `zolug-auth`. No hay interceptor de request: el token NO vive
 * en el cliente, lo maneja el navegador.
 */
export const api = axios.create({
  baseURL: env.API_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
});

// Interceptor de respuesta: ante un 401 (sesión caída/expirada), se limpia el
// estado local y se manda a login. Se exceptúan las rutas de auth para no
// entrar en bucle cuando el propio login devuelve 401.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url: string = error?.config?.url ?? '';
    const isAuthRoute = url.includes('/auth/login') || url.includes('/auth/logout');
    if (status === 401 && !isAuthRoute) {
      useAuthStore.getState().logout();
      if (window.location.pathname !== ROUTES.login) {
        window.location.href = ROUTES.login;
      }
    }
    return Promise.reject(error);
  },
);
