import type { LucideIcon } from 'lucide-react';
import { BookOpen, Search, Users } from 'lucide-react';

/**
 * Fuente única de los módulos del rail del shell. El `DashboardLayout` y el
 * router leen de aquí: añadir un módulo es sumarlo a esta lista y montar su
 * pantalla real (hoy son placeholders «por construir»). El orden es el del rail,
 * de arriba abajo. El dashboard/inicio NO va aquí: es el destino del isotipo.
 */
export interface RailModule {
  slug: string;
  titulo: string;
  icon: LucideIcon;
  /** Ruta raíz del módulo; es a donde lleva su icono del rail. */
  base: string;
}

export const RAIL_MODULES: RailModule[] = [
  { slug: 'clientes', titulo: 'Clientes', icon: Users, base: '/clientes' },
  { slug: 'buscar', titulo: 'Buscar', icon: Search, base: '/buscar' },
  { slug: 'guia', titulo: 'Guía', icon: BookOpen, base: '/guia' },
];

/** Un módulo está activo si la ruta actual es su base o cuelga de ella. */
export function estaActivo(base: string, pathname: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}
