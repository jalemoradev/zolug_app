import { z } from 'zod';

// En dev VITE_API_URL es una ruta relativa ('/api/v1') que pasa por el proxy de
// Vite; en prod puede ser una URL absoluta. Aceptamos ambas.
const envSchema = z.object({
  VITE_API_URL: z.string().min(1),
  // Modo mock: corta la red y sirve datos de prueba (ver core/api/mock/). Solo dev.
  VITE_USE_MOCKS: z.string().optional(),
});

const parsed = envSchema.safeParse(import.meta.env);
if (!parsed.success) {
  throw new Error(`Variables de entorno invalidas: ${parsed.error.message}`);
}

export const env = {
  API_URL: parsed.data.VITE_API_URL,
  USE_MOCKS: parsed.data.VITE_USE_MOCKS === 'true',
} as const;
