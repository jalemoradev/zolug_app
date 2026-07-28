import { useMemo } from 'react';
import {
  useGetAllCities,
  useGetDepartments,
  useGetHealthAffiliates,
  useGetHealthEntities,
  useGetHealthRegimes,
  useGetHealthStatuses,
  useGetPropertyTypes,
  useGetVehicleTypes,
} from '@/modules/types/hooks/useTypes';
import type {
  CatalogItem,
  City,
  Department,
} from '@/modules/types/types/types.types';

export interface ClientCatalogLabels {
  vehicleTypes: ReadonlyMap<string, string>;
  propertyTypes: ReadonlyMap<string, string>;
  healthRegimes: ReadonlyMap<string, string>;
  healthEntities: ReadonlyMap<string, string>;
  healthAffiliates: ReadonlyMap<string, string>;
  healthStatuses: ReadonlyMap<string, string>;
  departments: ReadonlyMap<string, string>;
  cities: ReadonlyMap<string, string>;
}

const toLabelMap = (items: CatalogItem[] | undefined): Map<string, string> =>
  new Map((items ?? []).map((item) => [item.id, item.label]));

const toNameMap = (
  items: Department[] | City[] | undefined
): Map<string, string> => new Map((items ?? []).map((item) => [item.id, item.name]));

/**
 * Mapas id → etiqueta de los catálogos usados en el perfil del cliente.
 * Los catálogos ya se cachean 5 minutos en el módulo types; el perfil solo
 * los transforma para pintar etiquetas legibles en vez de UUIDs.
 */
export const useClientCatalogLabels = (): ClientCatalogLabels => {
  const { data: vehicleTypeItems } = useGetVehicleTypes();
  const { data: propertyTypeItems } = useGetPropertyTypes();
  const { data: healthRegimeItems } = useGetHealthRegimes();
  const { data: healthEntityItems } = useGetHealthEntities();
  const { data: healthAffiliateItems } = useGetHealthAffiliates();
  const { data: healthStatusItems } = useGetHealthStatuses();
  const { data: departmentItems } = useGetDepartments();
  const { data: cityItems } = useGetAllCities();

  return useMemo(
    () => ({
      vehicleTypes: toLabelMap(vehicleTypeItems),
      propertyTypes: toLabelMap(propertyTypeItems),
      healthRegimes: toLabelMap(healthRegimeItems),
      healthEntities: toLabelMap(healthEntityItems),
      healthAffiliates: toLabelMap(healthAffiliateItems),
      healthStatuses: toLabelMap(healthStatusItems),
      departments: toNameMap(departmentItems),
      cities: toNameMap(cityItems),
    }),
    [
      vehicleTypeItems,
      propertyTypeItems,
      healthRegimeItems,
      healthEntityItems,
      healthAffiliateItems,
      healthStatusItems,
      departmentItems,
      cityItems,
    ]
  );
};
