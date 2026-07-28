import { api } from '@/core/api/api';
import type { ApiResponse } from '@/core/api/types';
import type {
  ClientEmail,
  ClientHealth,
  ClientJob,
  ClientPhone,
  ClientProperty,
  ClientResidence,
  ClientVehicle,
  CreateClientEmail,
  CreateClientHealth,
  CreateClientJob,
  CreateClientPhone,
  CreateClientProperty,
  CreateClientResidence,
  CreateClientVehicle,
} from '../types/clients.types';

// Capa de datos de los satélites del cliente (plan F2 / endpoints B2).
// El asesor solo agrega y edita — NUNCA elimina (decisión D5): aquí no hay DELETE.

type SatellitePath =
  | 'phones'
  | 'emails'
  | 'vehicles'
  | 'properties'
  | 'residences'
  | 'jobs';

const addItem = async <TPayload, TItem>(
  clientId: string,
  path: SatellitePath,
  payload: TPayload
): Promise<TItem> => {
  const { data } = await api.post<ApiResponse<TItem>>(
    `/clients/${clientId}/${path}`,
    payload
  );
  if (!data.data) {
    throw new Error('Respuesta sin datos al agregar el registro');
  }
  return data.data;
};

const updateItem = async <TPayload, TItem>(
  clientId: string,
  path: SatellitePath,
  itemId: string,
  payload: Partial<TPayload>
): Promise<TItem> => {
  const { data } = await api.patch<ApiResponse<TItem>>(
    `/clients/${clientId}/${path}/${itemId}`,
    payload
  );
  if (!data.data) {
    throw new Error('Respuesta sin datos al actualizar el registro');
  }
  return data.data;
};

const upsertHealth = async (
  clientId: string,
  payload: CreateClientHealth
): Promise<ClientHealth> => {
  const { data } = await api.put<ApiResponse<ClientHealth>>(
    `/clients/${clientId}/health`,
    payload
  );
  if (!data.data) {
    throw new Error('Respuesta sin datos al guardar la información de salud');
  }
  return data.data;
};

export const clientsSatellitesService = {
  addPhone: (clientId: string, payload: CreateClientPhone) =>
    addItem<CreateClientPhone, ClientPhone>(clientId, 'phones', payload),
  updatePhone: (
    clientId: string,
    itemId: string,
    payload: Partial<CreateClientPhone>
  ) => updateItem<CreateClientPhone, ClientPhone>(clientId, 'phones', itemId, payload),

  addEmail: (clientId: string, payload: CreateClientEmail) =>
    addItem<CreateClientEmail, ClientEmail>(clientId, 'emails', payload),
  updateEmail: (
    clientId: string,
    itemId: string,
    payload: Partial<CreateClientEmail>
  ) => updateItem<CreateClientEmail, ClientEmail>(clientId, 'emails', itemId, payload),

  addVehicle: (clientId: string, payload: CreateClientVehicle) =>
    addItem<CreateClientVehicle, ClientVehicle>(clientId, 'vehicles', payload),
  updateVehicle: (
    clientId: string,
    itemId: string,
    payload: Partial<CreateClientVehicle>
  ) =>
    updateItem<CreateClientVehicle, ClientVehicle>(
      clientId,
      'vehicles',
      itemId,
      payload
    ),

  addProperty: (clientId: string, payload: CreateClientProperty) =>
    addItem<CreateClientProperty, ClientProperty>(clientId, 'properties', payload),
  updateProperty: (
    clientId: string,
    itemId: string,
    payload: Partial<CreateClientProperty>
  ) =>
    updateItem<CreateClientProperty, ClientProperty>(
      clientId,
      'properties',
      itemId,
      payload
    ),

  addResidence: (clientId: string, payload: CreateClientResidence) =>
    addItem<CreateClientResidence, ClientResidence>(clientId, 'residences', payload),
  updateResidence: (
    clientId: string,
    itemId: string,
    payload: Partial<CreateClientResidence>
  ) =>
    updateItem<CreateClientResidence, ClientResidence>(
      clientId,
      'residences',
      itemId,
      payload
    ),

  addJob: (clientId: string, payload: CreateClientJob) =>
    addItem<CreateClientJob, ClientJob>(clientId, 'jobs', payload),
  updateJob: (
    clientId: string,
    itemId: string,
    payload: Partial<CreateClientJob>
  ) => updateItem<CreateClientJob, ClientJob>(clientId, 'jobs', itemId, payload),

  upsertHealth,
};
