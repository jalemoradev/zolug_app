import { api } from '@/core/api/api';
import type { ApiResponse } from '@/core/api/types';
import type {
  Company,
  CreateCompanyPayload,
  UpdateCompanyPayload,
} from '../types/companies.types';

// GET /companies devuelve data: null cuando la empresa aun no se configura —
// null aqui NO es un error, es el estado "sin configurar".
const getCompany = async (): Promise<Company | null> => {
  const { data } = await api.get<ApiResponse<Company | null>>('/companies');
  return data.data ?? null;
};

const createCompany = async (
  payload: CreateCompanyPayload
): Promise<Company> => {
  const { data } = await api.post<ApiResponse<Company>>('/companies', payload);
  if (!data.data) {
    throw new Error('Respuesta de creación de empresa sin datos');
  }
  return data.data;
};

const updateCompany = async ({
  companyId,
  payload,
}: {
  companyId: string;
  payload: UpdateCompanyPayload;
}): Promise<Company> => {
  const { data } = await api.patch<ApiResponse<Company>>(
    `/companies/${companyId}`,
    payload
  );
  if (!data.data) {
    throw new Error('Respuesta de actualización de empresa sin datos');
  }
  return data.data;
};

export const companiesService = { getCompany, createCompany, updateCompany };
