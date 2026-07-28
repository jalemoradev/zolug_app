import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { toast } from 'sonner';
import type { ApiError } from '@/core/api/types';
import { clientsSatellitesService } from '../services/clients-satellites.service';
import type {
  CreateClientEmail,
  CreateClientHealth,
  CreateClientJob,
  CreateClientPhone,
  CreateClientProperty,
  CreateClientResidence,
  CreateClientVehicle,
} from '../types/clients.types';

// Mutaciones de los satélites del cliente (perfil editable, F2 Gestión).
// Al éxito invalidan TODO lo que empiece por ['credits'] y ['clients']:
// el perfil llega tanto por /credits/:operation/client como por /clients/:id.

export interface UpdateSatelliteVariables<TPayload> {
  itemId: string;
  payload: Partial<TPayload>;
}

const useSatelliteMutation = <TVariables, TResult>(
  mutationFn: (variables: TVariables) => Promise<TResult>,
  successMessage: string,
  fallbackErrorMessage: string
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['credits'] });
      void queryClient.invalidateQueries({ queryKey: ['clients'] });
      toast.success(successMessage);
    },
    onError: (error: AxiosError<ApiError>) => {
      toast.error(error.response?.data?.message ?? fallbackErrorMessage);
    },
  });
};

// ── Teléfonos ──────────────────────────────────────────────

export const useAddClientPhone = (clientId: string) =>
  useSatelliteMutation(
    (payload: CreateClientPhone) =>
      clientsSatellitesService.addPhone(clientId, payload),
    'Teléfono agregado',
    'No se pudo agregar el teléfono'
  );

export const useUpdateClientPhone = (clientId: string) =>
  useSatelliteMutation(
    ({ itemId, payload }: UpdateSatelliteVariables<CreateClientPhone>) =>
      clientsSatellitesService.updatePhone(clientId, itemId, payload),
    'Teléfono actualizado',
    'No se pudo actualizar el teléfono'
  );

// ── Correos ────────────────────────────────────────────────

export const useAddClientEmail = (clientId: string) =>
  useSatelliteMutation(
    (payload: CreateClientEmail) =>
      clientsSatellitesService.addEmail(clientId, payload),
    'Correo agregado',
    'No se pudo agregar el correo'
  );

export const useUpdateClientEmail = (clientId: string) =>
  useSatelliteMutation(
    ({ itemId, payload }: UpdateSatelliteVariables<CreateClientEmail>) =>
      clientsSatellitesService.updateEmail(clientId, itemId, payload),
    'Correo actualizado',
    'No se pudo actualizar el correo'
  );

// ── Vehículos ──────────────────────────────────────────────

export const useAddClientVehicle = (clientId: string) =>
  useSatelliteMutation(
    (payload: CreateClientVehicle) =>
      clientsSatellitesService.addVehicle(clientId, payload),
    'Vehículo agregado',
    'No se pudo agregar el vehículo'
  );

export const useUpdateClientVehicle = (clientId: string) =>
  useSatelliteMutation(
    ({ itemId, payload }: UpdateSatelliteVariables<CreateClientVehicle>) =>
      clientsSatellitesService.updateVehicle(clientId, itemId, payload),
    'Vehículo actualizado',
    'No se pudo actualizar el vehículo'
  );

// ── Propiedades ────────────────────────────────────────────

export const useAddClientProperty = (clientId: string) =>
  useSatelliteMutation(
    (payload: CreateClientProperty) =>
      clientsSatellitesService.addProperty(clientId, payload),
    'Propiedad agregada',
    'No se pudo agregar la propiedad'
  );

export const useUpdateClientProperty = (clientId: string) =>
  useSatelliteMutation(
    ({ itemId, payload }: UpdateSatelliteVariables<CreateClientProperty>) =>
      clientsSatellitesService.updateProperty(clientId, itemId, payload),
    'Propiedad actualizada',
    'No se pudo actualizar la propiedad'
  );

// ── Residencias ────────────────────────────────────────────

export const useAddClientResidence = (clientId: string) =>
  useSatelliteMutation(
    (payload: CreateClientResidence) =>
      clientsSatellitesService.addResidence(clientId, payload),
    'Residencia agregada',
    'No se pudo agregar la residencia'
  );

export const useUpdateClientResidence = (clientId: string) =>
  useSatelliteMutation(
    ({ itemId, payload }: UpdateSatelliteVariables<CreateClientResidence>) =>
      clientsSatellitesService.updateResidence(clientId, itemId, payload),
    'Residencia actualizada',
    'No se pudo actualizar la residencia'
  );

// ── Trabajos ───────────────────────────────────────────────

export const useAddClientJob = (clientId: string) =>
  useSatelliteMutation(
    (payload: CreateClientJob) =>
      clientsSatellitesService.addJob(clientId, payload),
    'Trabajo agregado',
    'No se pudo agregar el trabajo'
  );

export const useUpdateClientJob = (clientId: string) =>
  useSatelliteMutation(
    ({ itemId, payload }: UpdateSatelliteVariables<CreateClientJob>) =>
      clientsSatellitesService.updateJob(clientId, itemId, payload),
    'Trabajo actualizado',
    'No se pudo actualizar el trabajo'
  );

// ── Salud (upsert) ─────────────────────────────────────────

export const usePutClientHealth = (clientId: string) =>
  useSatelliteMutation(
    (payload: CreateClientHealth) =>
      clientsSatellitesService.upsertHealth(clientId, payload),
    'Información de salud guardada',
    'No se pudo guardar la información de salud'
  );
