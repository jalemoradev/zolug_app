// Espejo de Api/src/modules/assignments/types/assignment-data.type.ts.

export interface Assignment {
  operation: string;
  creditNumber: string;
  bankCode: string;
  advisor: string;
  createdAt: string;
  updatedAt: string;
}

/** Resultado de una asignación masiva (POST /assignments). */
export interface AssignResult {
  assigned: number;
  advisor: string;
}

// Payload de POST /assignments (espejo de AssignCreditsDto del backend).
export interface AssignCreditsPayload {
  operations: string[];
  advisor: string;
}

export interface GetAssignmentsParams {
  page?: number;
  limit?: number;
  advisor?: string;
}
