import type {
  AxiosAdapter,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import type { ApiResponse, PaginatedData } from '@/core/api/types';
import type { Client } from '@/modules/clients/types/clients.types';
import {
  MOCK_CLIENTS,
  MOCK_USER,
  buildMockClientDetail,
} from './mock-data';

// Adaptador de Axios para el modo mock (VITE_USE_MOCKS). Corta la red y responde
// con datos de prueba. Se activa en core/api/api.ts. Fácil de quitar: borrar la carpeta
// mock/ y el branch en api.ts.

const MOCK_DELAY_MS = 300; // simula latencia para que se vean skeletons/loaders

const wait = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, MOCK_DELAY_MS);
  });

const envelope = <T>(
  data: T,
  config: InternalAxiosRequestConfig
): AxiosResponse<ApiResponse<T>> => ({
  data: { status: 200, message: 'OK (mock)', data },
  status: 200,
  statusText: 'OK',
  headers: {},
  config,
});

const raw = <T>(
  data: T,
  config: InternalAxiosRequestConfig
): AxiosResponse<T> => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: {},
  config,
});

const onlyDigits = (value: string): string => value.replace(/\D/g, '');

const paginateClients = (
  config: InternalAxiosRequestConfig
): PaginatedData<Client> => {
  const params = config.params ?? {};
  const page = Number(params.page ?? 1);
  const limit = Number(params.limit ?? 8);
  const search = String(params.search ?? '').trim();

  const filtered = search
    ? MOCK_CLIENTS.filter((client) => {
        const term = search.toLowerCase();
        const digits = onlyDigits(search);
        return (
          client.fullName.toLowerCase().includes(term) ||
          (digits.length > 0 &&
            (onlyDigits(client.documentNumber).includes(digits) ||
              onlyDigits(client.primaryPhone ?? '').includes(digits)))
        );
      })
    : MOCK_CLIENTS;

  const total = filtered.length;
  const start = (page - 1) * limit;
  return {
    items: filtered.slice(start, start + limit),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
};

export const mockAdapter: AxiosAdapter = async (config) => {
  await wait();

  const method = (config.method ?? 'get').toLowerCase();
  const url = config.url ?? '';

  // ── auth ──
  if (method === 'post' && url.endsWith('/auth/login')) {
    return envelope({ user: MOCK_USER }, config);
  }
  if (method === 'post' && url.endsWith('/auth/logout')) {
    return envelope(null, config);
  }
  if (method === 'get' && url.endsWith('/auth/me')) {
    return envelope(MOCK_USER, config);
  }

  // ── clients ──
  if (method === 'get' && url.endsWith('/clients/template')) {
    return raw(new Blob(['mock template'], { type: 'text/plain' }), config);
  }
  if (method === 'get' && /\/clients\/[^/]+$/.test(url)) {
    const clientId = url.split('/').pop() ?? '';
    return envelope(buildMockClientDetail(clientId), config);
  }
  if (method === 'get' && url.endsWith('/clients')) {
    return envelope(paginateClients(config), config);
  }
  if (method === 'post' && url.endsWith('/clients')) {
    return envelope(buildMockClientDetail(MOCK_CLIENTS[0].id), config);
  }

  // ── resto: aún sin mock. Devuelve data vacía → la pantalla muestra su estado
  //    de error/vacío en vez de colgarse contra un backend inexistente. ──
  return envelope(null, config);
};
