import { z } from 'zod';

// Esquemas Zod compartidos por varios modulos.
// Los esquemas especificos de un modulo viven en su carpeta.

export const documentTypeSchema = z.enum(['CC', 'CE', 'PA']);

export const paginationSchema = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
});
