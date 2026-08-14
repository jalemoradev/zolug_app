import { z } from 'zod';

/** Único punto de acceso a las variables de entorno, validadas con Zod. */
const schema = z.object({
  API_URL: z.string().min(1, 'VITE_API_URL es obligatorio'),
});

export const env = schema.parse({
  API_URL: import.meta.env.VITE_API_URL,
});
