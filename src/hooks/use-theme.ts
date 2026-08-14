import { createContext, useContext } from "react";

export interface ThemeValue {
  dark: boolean;
  toggle: () => void;
}

export const ThemeContext = createContext<ThemeValue | null>(null);

/**
 * Tema con la clase `.dark` en la raíz — el conmutador de coss ui.
 * El estado vive en <ThemeProvider>, en App.tsx, para que valga en TODAS
 * las rutas: antes cada pantalla lo montaba por su cuenta y el tema
 * dependía de por dónde se hubiera entrado.
 */
export function useTheme(): ThemeValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme debe usarse dentro de <ThemeProvider>");
  return ctx;
}
