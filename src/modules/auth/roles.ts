import type { UserRoleCode } from '@/modules/auth/types/auth.types';

/**
 * Etiquetas legibles de los roles del catálogo types_user_roles. Si aparece un
 * code sin mapear, se muestra el propio code (nunca una cadena vacía).
 */
const ROLE_LABELS: Record<string, string> = {
  SUPER: 'Super',
  ADMINISTRATOR: 'Administrador',
  COORDINATOR: 'Coordinador',
  ADVISOR: 'Asesor',
  LAWYER: 'Abogado',
  LAWYER_ASSISTANT: 'Asistente legal',
};

export function roleLabel(code: UserRoleCode | undefined): string {
  if (!code) return '';
  return ROLE_LABELS[code] ?? code;
}

/** Iniciales para el avatar del topbar, a partir del nombre completo. */
export function iniciales(fullName: string | undefined): string {
  if (!fullName) return '·';
  const partes = fullName.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '·';
  const primera = partes[0][0] ?? '';
  const segunda = partes.length > 1 ? (partes[partes.length - 1][0] ?? '') : '';
  return (primera + segunda).toUpperCase();
}
