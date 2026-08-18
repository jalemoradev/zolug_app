import { useCallback, useEffect, useMemo, useState } from 'react';
import type React from 'react';
import { ThemeContext } from '@/hooks/use-theme';

const CLAVE = 'zolug-theme';

/**
 * Estado del tema (clase `.dark` en la raíz) para TODAS las rutas. Arranca en
 * oscuro —el tema medido de Plasma— salvo que ya se haya elegido claro. El
 * módulo auth fuerza oscuro por su cuenta mientras está montado; al salir se
 * restaura lo que diga este proveedor.
 */
export function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const [dark, setDark] = useState(() => localStorage.getItem(CLAVE) !== 'light');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem(CLAVE, dark ? 'dark' : 'light');
  }, [dark]);

  const toggle = useCallback(() => setDark((d) => !d), []);
  const value = useMemo(() => ({ dark, toggle }), [dark, toggle]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
