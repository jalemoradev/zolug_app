import { useQuery } from '@tanstack/react-query';
import { typesService } from '../services/types.service';

// Los catálogos cambian rarísimo: se cachean 5 minutos.
const CATALOG_STALE_TIME_MS = 5 * 60 * 1000;

export const useGetBanks = () =>
  useQuery({
    queryKey: ['types', 'banks'],
    queryFn: typesService.getBanks,
    staleTime: CATALOG_STALE_TIME_MS,
  });

export const useGetVehicleTypes = () =>
  useQuery({
    queryKey: ['types', 'vehicles'],
    queryFn: typesService.getVehicleTypes,
    staleTime: CATALOG_STALE_TIME_MS,
  });

export const useGetPropertyTypes = () =>
  useQuery({
    queryKey: ['types', 'properties'],
    queryFn: typesService.getPropertyTypes,
    staleTime: CATALOG_STALE_TIME_MS,
  });

export const useGetHealthRegimes = () =>
  useQuery({
    queryKey: ['types', 'health-regimes'],
    queryFn: typesService.getHealthRegimes,
    staleTime: CATALOG_STALE_TIME_MS,
  });

export const useGetHealthEntities = () =>
  useQuery({
    queryKey: ['types', 'health-entities'],
    queryFn: typesService.getHealthEntities,
    staleTime: CATALOG_STALE_TIME_MS,
  });

export const useGetHealthAffiliates = () =>
  useQuery({
    queryKey: ['types', 'health-affiliates'],
    queryFn: typesService.getHealthAffiliates,
    staleTime: CATALOG_STALE_TIME_MS,
  });

export const useGetHealthStatuses = () =>
  useQuery({
    queryKey: ['types', 'health-statuses'],
    queryFn: typesService.getHealthStatuses,
    staleTime: CATALOG_STALE_TIME_MS,
  });

export const useGetDepartments = () =>
  useQuery({
    queryKey: ['types', 'departments'],
    queryFn: typesService.getDepartments,
    staleTime: CATALOG_STALE_TIME_MS,
  });

/** Todas las ciudades del país, para resolver etiquetas en vistas de perfil. */
export const useGetAllCities = () =>
  useQuery({
    queryKey: ['types', 'cities', 'all'],
    queryFn: () => typesService.getCities(),
    staleTime: CATALOG_STALE_TIME_MS,
  });

export const useGetCities = (departmentId?: string) =>
  useQuery({
    queryKey: ['types', 'cities', departmentId],
    queryFn: () => typesService.getCities(departmentId),
    // No dispara hasta que el usuario elige departamento.
    enabled: Boolean(departmentId),
    staleTime: CATALOG_STALE_TIME_MS,
  });
