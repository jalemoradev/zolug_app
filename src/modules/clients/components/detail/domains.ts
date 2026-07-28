import {
  Briefcase,
  Car,
  HeartPulse,
  Home,
  Mail,
  MapPin,
  Phone,
  type LucideIcon,
} from 'lucide-react';
import type {
  ClientEmail,
  ClientHealth,
  ClientJob,
  ClientPhone,
  ClientProperty,
  ClientResidence,
  ClientVehicle,
} from '../../types/clients.types';

// Estado satélite del detalle. En esta fase se muta EN MEMORIA (como el mockup);
// el cableado a los endpoints reales de satélites llega con el backend.
export interface ClientSatellites {
  phones: ClientPhone[];
  emails: ClientEmail[];
  residences: ClientResidence[];
  jobs: ClientJob[];
  health: ClientHealth | null;
  vehicles: ClientVehicle[];
  properties: ClientProperty[];
}

// Los 7 dominios satélite del cliente (client_detali.html): cada icono de la
// card de identidad abre el bottom sheet de su dominio.
export type ClientDomain =
  | 'phones'
  | 'emails'
  | 'residences'
  | 'jobs'
  | 'health'
  | 'vehicles'
  | 'properties';

interface DomainMeta {
  icon: LucideIcon;
  title: string;
  /** Hint del sheet: enseña la regla de marcado del dominio (HINTS del mockup). */
  rule: string;
  /** Label del radio de selección única; null = dominio sin marca. */
  flagLabel: string | null;
}

export const DOMAIN_META: Record<ClientDomain, DomainMeta> = {
  phones: {
    icon: Phone,
    title: 'Teléfonos',
    rule: 'Un solo teléfono principal; varios pueden estar en uso.',
    flagLabel: 'Principal',
  },
  emails: {
    icon: Mail,
    title: 'Correos',
    rule: 'Un solo correo principal; varios pueden estar en uso.',
    flagLabel: 'Principal',
  },
  residences: {
    icon: MapPin,
    title: 'Residencias',
    rule: 'Marca cuál es la residencia actual.',
    flagLabel: 'Actual',
  },
  jobs: {
    icon: Briefcase,
    title: 'Trabajos',
    rule: 'Marca cuál es el trabajo activo.',
    flagLabel: 'Activo',
  },
  health: {
    icon: HeartPulse,
    title: 'Salud (EPS)',
    rule: 'Marca cuál es la EPS vigente.',
    flagLabel: 'Vigente',
  },
  vehicles: {
    icon: Car,
    title: 'Vehículos',
    rule: 'Registra los vehículos del cliente.',
    flagLabel: null,
  },
  properties: {
    icon: Home,
    title: 'Propiedades',
    rule: 'Registra las propiedades del cliente.',
    flagLabel: null,
  },
};

export const DOMAIN_ORDER: readonly ClientDomain[] = [
  'phones',
  'emails',
  'residences',
  'jobs',
  'health',
  'vehicles',
  'properties',
];
