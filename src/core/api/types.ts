// Envelope de TODAS las respuestas del backend NestJS.
export interface ApiResponse<T> {
  status: number;
  message: string;
  data?: T;
}

// Cuerpo de error del backend (usado en toasts de mutaciones).
export interface ApiError {
  status: number;
  message: string;
}

// Datos paginados: data.items + metadatos.
export interface PaginatedData<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
