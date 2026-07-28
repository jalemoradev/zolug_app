import type { UserType } from '@/modules/auth/types/auth.types';

// Espejo del select seguro del backend (users.service SAFE_USER_SELECT).
export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  userType: UserType;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type DocumentType = 'CC' | 'CE' | 'PA';
export type Gender = 'MALE' | 'FEMALE';

// Payload de POST /users (espejo de CreateUserDto del backend).
export interface CreateUserPayload {
  username: string;
  email: string;
  fullName: string;
  password: string;
  userType: UserType;
  documentType?: DocumentType;
  documentNumber?: string;
  phone?: string;
  gender?: Gender;
}

export interface GetUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  userType?: UserType;
}

// Espejo EXACTO de Api/src/modules/users/role-hierarchy.ts. Es UX: el select
// de rol solo ofrece lo permitido; el backend revalida con ForbiddenException.
export const USER_CREATION_MATRIX: Record<UserType, readonly UserType[]> = {
  SUPER: ['ADMINISTRATOR'],
  ADMINISTRATOR: ['COORDINATOR', 'LAWYER', 'LAWYER_ASSISTANT'],
  COORDINATOR: ['ADVISOR'],
  ADVISOR: [],
  LAWYER: [],
  LAWYER_ASSISTANT: [],
} as const;

// Etiquetas en español para mostrar roles al usuario (el codigo vive en ingles).
export const ROLE_LABELS: Record<UserType, string> = {
  SUPER: 'Superadministrador',
  ADMINISTRATOR: 'Administrador',
  COORDINATOR: 'Coordinador',
  ADVISOR: 'Asesor',
  LAWYER: 'Abogado',
  LAWYER_ASSISTANT: 'Asistente jurídico',
};
