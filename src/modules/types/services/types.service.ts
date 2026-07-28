import { api } from '@/core/api/api';
import type { ApiResponse } from '@/core/api/types';
import type { CatalogItem, City, Department } from '../types/types.types';

const getCatalog = async (endpoint: string): Promise<CatalogItem[]> => {
  const { data } = await api.get<ApiResponse<CatalogItem[]>>(
    `/types/${endpoint}`
  );
  if (!data.data) {
    throw new Error(`Respuesta de /types/${endpoint} sin datos`);
  }
  return data.data;
};

const getBanks = (): Promise<CatalogItem[]> => getCatalog('banks');
const getVehicleTypes = (): Promise<CatalogItem[]> => getCatalog('vehicles');
const getPropertyTypes = (): Promise<CatalogItem[]> => getCatalog('properties');
const getHealthRegimes = (): Promise<CatalogItem[]> =>
  getCatalog('health-regimes');
const getHealthEntities = (): Promise<CatalogItem[]> =>
  getCatalog('health-entities');
const getHealthAffiliates = (): Promise<CatalogItem[]> =>
  getCatalog('health-affiliates');
const getHealthStatuses = (): Promise<CatalogItem[]> =>
  getCatalog('health-statuses');

const getDepartments = async (): Promise<Department[]> => {
  const { data } = await api.get<ApiResponse<Department[]>>(
    '/types/departments'
  );
  if (!data.data) {
    throw new Error('Respuesta de /types/departments sin datos');
  }
  return data.data;
};

const getCities = async (departmentId?: string): Promise<City[]> => {
  const { data } = await api.get<ApiResponse<City[]>>('/types/cities', {
    params: departmentId ? { departmentId } : {},
  });
  if (!data.data) {
    throw new Error('Respuesta de /types/cities sin datos');
  }
  return data.data;
};

export const typesService = {
  getBanks,
  getVehicleTypes,
  getPropertyTypes,
  getHealthRegimes,
  getHealthEntities,
  getHealthAffiliates,
  getHealthStatuses,
  getDepartments,
  getCities,
};
