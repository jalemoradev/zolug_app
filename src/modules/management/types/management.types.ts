import type { Credit } from '@/modules/credits/types/credits.types';

// Espejo de Api/src/modules/management/types. Fechas como string ISO.

/** Resumen de la última llamada de un crédito dentro de la cola. */
export interface ManagementLastCall {
  startedAt: string;
  endedAt: string | null;
  status: string | null;
  subStatus: string | null;
}

/** Ítem de la cola: misma forma del GET /credits + su última llamada. */
export interface ManagementQueueItem extends Credit {
  lastCall: ManagementLastCall | null;
}

/**
 * Cola completa del asesor (due_date ASC, nulls al final).
 * `suggestedIndex`: primer crédito sin llamada terminada hoy (0 si no hay).
 */
export interface ManagementQueue {
  items: ManagementQueueItem[];
  total: number;
  suggestedIndex: number;
}

/** Llamada de gestión (espejo de CallData del backend). */
export interface ManagementCall {
  id: string;
  operation: string;
  advisor: string;
  startedAt: string;
  endedAt: string | null;
  status: string | null;
  subStatus: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Payload de PATCH /management/calls/:id/end (espejo de EndCallDto). */
export interface EndCallPayload {
  status: string;
  subStatus?: string;
}

// PROVISIONAL hasta definir catálogo D2: el backend hoy acepta texto libre
// (≤60 caracteres). Cuando el usuario entregue la lista real (tabla
// types_management_statuses), esta constante se reemplaza por el catálogo.
export const TYPIFICATION_OPTIONS = [
  'No contesta',
  'Número equivocado',
  'Ilocalizable',
  'Mensaje con tercero',
  'Volver a llamar',
  'Promesa de pago',
  'Acuerdo de pago',
  'Renuente al pago',
  'Ya pagó',
  'Cliente fallecido',
] as const;
