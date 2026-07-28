export type DocumentType = 'CC' | 'CE' | 'PA';

export interface Client {
  id: string;
  documentType: DocumentType;
  documentNumber: string;
  fullName: string;
  // Reason: columna del listado (mockup clients.md) — join del teléfono con
  // is_primary en client_phones. El backend debe incluirlo en GET /clients.
  primaryPhone?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GetClientsParams {
  page?: number;
  limit?: number;
  search?: string;
}

// ── Payload de POST /clients (espejo de CreateClientDto y sus DTOs anidados) ──

export interface CreateClientEmail {
  email: string;
  description?: string;
  inUse?: boolean;
  isPrimary?: boolean;
}

export interface CreateClientPhone {
  phoneNumber: string;
  description?: string;
  inUse?: boolean;
  isPrimary?: boolean;
}

export interface CreateClientVehicle {
  typeVehicleId: string;
  brand: string;
  model: string;
  plate: string;
  description?: string;
}

export interface CreateClientProperty {
  typePropertyId: string;
  departmentId: string;
  cityId: string;
  neighborhood: string;
  address: string;
  registrationNumber?: string;
  description?: string;
}

export interface CreateClientResidence {
  isAbroad?: boolean;
  departmentId?: string;
  cityId?: string;
  neighborhood?: string;
  address?: string;
  description?: string;
  isCurrent?: boolean;
}

export interface CreateClientJob {
  departmentId: string;
  cityId: string;
  neighborhood: string;
  address: string;
  employerName: string;
  employerPhone: string;
  salary: number;
  isActive?: boolean;
}

export interface CreateClientHealth {
  typeHealthRegimeId: string;
  typeHealthEntityId: string;
  typeHealthAffiliateId: string;
  typeHealthStatusId: string;
  sisbenLevel?: string;
}

export interface CreateClientPayload {
  documentType: DocumentType;
  documentNumber: string;
  fullName: string;
  emails?: CreateClientEmail[];
  phones?: CreateClientPhone[];
  vehicles?: CreateClientVehicle[];
  properties?: CreateClientProperty[];
  residences?: CreateClientResidence[];
  jobs?: CreateClientJob[];
  health?: CreateClientHealth;
}

// ── Respuesta de POST /clients y GET /clients/:id ──
// Espejo de Api/src/modules/clients/types/client-data.type.ts. Fechas ISO.

export interface ClientEmail {
  id: string;
  email: string;
  description: string | null;
  inUse: boolean;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClientPhone {
  id: string;
  phoneNumber: string;
  description: string | null;
  inUse: boolean;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClientVehicle {
  id: string;
  typeVehicleId: string;
  brand: string;
  model: string;
  plate: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ClientProperty {
  id: string;
  typePropertyId: string;
  departmentId: string;
  cityId: string;
  neighborhood: string;
  address: string;
  registrationNumber: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ClientResidence {
  id: string;
  isAbroad: boolean;
  departmentId: string | null;
  cityId: string | null;
  neighborhood: string | null;
  address: string | null;
  description: string | null;
  isCurrent: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClientJob {
  id: string;
  departmentId: string;
  cityId: string;
  neighborhood: string;
  address: string;
  employerName: string;
  employerPhone: string;
  salary: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClientHealth {
  id: string;
  typeHealthRegimeId: string;
  typeHealthEntityId: string;
  typeHealthAffiliateId: string;
  typeHealthStatusId: string;
  sisbenLevel: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Cliente completo con toda su información satélite. */
export interface ClientDetail extends Client {
  emails: ClientEmail[];
  phones: ClientPhone[];
  vehicles: ClientVehicle[];
  properties: ClientProperty[];
  residences: ClientResidence[];
  jobs: ClientJob[];
  health: ClientHealth | null;
}
