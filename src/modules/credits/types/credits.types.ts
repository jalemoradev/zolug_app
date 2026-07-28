import type { DocumentType } from '@/modules/clients/types/clients.types';

// Espejo de Api/src/modules/credits/types/credit-data.type.ts.
// Fechas como string ISO; dinero como string (decimales de Postgres).

export interface CreditHolder {
  id: string;
  fullName: string;
  documentType: DocumentType;
  documentNumber: string;
}

export interface CreditBalance {
  capital: string;
  total: string;
}

export interface CreditAssignment {
  advisor: string;
}

export interface Credit {
  operation: string;
  creditNumber: string;
  bankCode: string;
  codebtorClientIds: string[];
  dueDate: string | null;
  entryDate: string | null;
  branch: string | null;
  dependency: string | null;
  holder: CreditHolder;
  balance: CreditBalance | null;
  assignment: CreditAssignment | null;
  createdAt: string;
  updatedAt: string;
}

// Payload de POST /credits (espejo de CreateCreditDto del backend).
export interface CreateCreditPayload {
  // Reason: solo dígitos y puede empezar por 0 — SIEMPRE string, nunca number.
  creditNumber: string;
  bankCode: string;
  holderClientId: string;
  codebtorClientIds?: string[];
  dueDate?: string; // 'YYYY-MM-DD'
  entryDate?: string; // 'YYYY-MM-DD'
  branch?: string;
  dependency?: string;
  capital: number;
  total: number;
}

export interface GetCreditsParams {
  page?: number;
  limit?: number;
  search?: string;
  advisor?: string;
  unassigned?: boolean;
}
