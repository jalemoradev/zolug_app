import {
  Briefcase,
  Building2,
  Car,
  HeartPulse,
  Mail,
  MapPin,
  Phone,
  type LucideIcon,
} from 'lucide-react';
import type { ClientDetail } from '../../types/clients.types';

// Definición compartida de las 7 secciones del perfil (cards + drawer).
// Contacto va en DOS cards — Teléfonos y Correos — por la decisión D1 del
// plan 04: un conteo exacto por tipo es más claro que una card mixta.

export type ClientSectionKey =
  | 'phones'
  | 'emails'
  | 'vehicles'
  | 'properties'
  | 'residences'
  | 'jobs'
  | 'health';

export interface ClientSectionDefinition {
  key: ClientSectionKey;
  label: string;
  icon: LucideIcon;
  /** Etiqueta del botón "Nuevo" del footer del drawer (null = sin acción de lista). */
  newLabel: string | null;
  emptyMessage: string;
}

export const CLIENT_SECTIONS: readonly ClientSectionDefinition[] = [
  {
    key: 'phones',
    label: 'Teléfonos',
    icon: Phone,
    newLabel: 'Nuevo teléfono',
    emptyMessage: 'Sin teléfonos registrados.',
  },
  {
    key: 'emails',
    label: 'Correos',
    icon: Mail,
    newLabel: 'Nuevo correo',
    emptyMessage: 'Sin correos registrados.',
  },
  {
    key: 'vehicles',
    label: 'Vehículos',
    icon: Car,
    newLabel: 'Nuevo vehículo',
    emptyMessage: 'Sin vehículos registrados.',
  },
  {
    key: 'properties',
    label: 'Propiedades',
    icon: Building2,
    newLabel: 'Nueva propiedad',
    emptyMessage: 'Sin propiedades registradas.',
  },
  {
    key: 'residences',
    label: 'Residencias',
    icon: MapPin,
    newLabel: 'Nueva residencia',
    emptyMessage: 'Sin residencias registradas.',
  },
  {
    key: 'jobs',
    label: 'Trabajos',
    icon: Briefcase,
    newLabel: 'Nuevo trabajo',
    emptyMessage: 'Sin trabajos registrados.',
  },
  {
    key: 'health',
    label: 'Salud',
    icon: HeartPulse,
    newLabel: null,
    emptyMessage: 'Sin información de salud registrada.',
  },
] as const;

export const sectionByKey = (key: ClientSectionKey): ClientSectionDefinition =>
  // Reason: las 7 claves de ClientSectionKey están en CLIENT_SECTIONS; el
  // find nunca falla y el non-null evita un fallback artificial.
  CLIENT_SECTIONS.find((section) => section.key === key)!;

/** Conteo que muestra la card; salud es uno-a-uno (D4) y se pinta aparte. */
export const sectionCount = (
  client: ClientDetail,
  key: Exclude<ClientSectionKey, 'health'>
): number => client[key].length;
