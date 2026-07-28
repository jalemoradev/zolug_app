import { useEffect, useState } from 'react';

// Retrasa la propagacion de un valor: la busqueda no dispara una peticion
// por cada tecla, sino cuando el usuario deja de escribir.
export const useDebouncedValue = <T>(value: T, delayMs: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delayMs);
    return () => clearTimeout(handler);
  }, [value, delayMs]);

  return debouncedValue;
};
