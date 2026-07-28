import type { AuthUser } from '@/modules/auth/types/auth.types';
import type {
  Client,
  ClientDetail,
  DocumentType,
} from '@/modules/clients/types/clients.types';

// ============================================================================
// Datos de prueba para el modo mock (VITE_USE_MOCKS). NO son producción.
// Permiten ver el diseño sin backend. Fiel a los tipos del front.
// ============================================================================

const NOW = '2026-07-25T00:00:00.000Z';

// Usuario SUPER: así el rail muestra todas las opciones (Empresa/Usuarios/…).
export const MOCK_USER: AuthUser = {
  id: 'mock-user-1',
  username: 'ana.gomez',
  email: 'ana.gomez@codelab.co',
  fullName: 'Ana Gómez',
  userType: 'SUPER',
  active: true,
};

const FIRST_NAMES = [
  'Marta Lucía',
  'Carlos Andrés',
  'Diana Patricia',
  'Jorge Enrique',
  'Luz Marina',
  'Óscar Iván',
  'Sandra Milena',
  'Julián David',
  'Claudia Rocío',
  'Andrés Felipe',
  'Gloria Esperanza',
  'Néstor Raúl',
];
const LAST_NAMES = [
  'Restrepo Vélez',
  'Gómez Ospina',
  'Ramírez Cardona',
  'Torres Buitrago',
  'Muñoz Arango',
  'Castaño Ruiz',
  'Vargas Mejía',
  'Herrera Pineda',
  'Salazar Quintero',
  'Ortiz Bedoya',
];
const DOC_TYPES: DocumentType[] = ['CC', 'CC', 'CC', 'CE', 'PA'];

export const MOCK_CLIENTS: Client[] = Array.from({ length: 24 }, (_, index) => {
  const first = FIRST_NAMES[index % FIRST_NAMES.length];
  const last = LAST_NAMES[index % LAST_NAMES.length];
  return {
    id: `mock-client-${index + 1}`,
    documentType: DOC_TYPES[index % DOC_TYPES.length],
    documentNumber: String(1010101010 + index * 137),
    fullName: `${first} ${last}`,
    primaryPhone: `31${String(23456789 + index * 911).padStart(8, '0')}`,
    createdAt: NOW,
    updatedAt: NOW,
  };
});

// Detalle rico para la pantalla de detalle (Fase 4). Se reutiliza para cualquier id.
export const buildMockClientDetail = (clientId: string): ClientDetail => {
  const base =
    MOCK_CLIENTS.find((client) => client.id === clientId) ?? MOCK_CLIENTS[0];
  return {
    ...base,
    phones: [
      {
        id: 'ph-1',
        phoneNumber: '3104567890',
        description: 'Celular personal',
        inUse: true,
        isPrimary: true,
        createdAt: NOW,
        updatedAt: NOW,
      },
      {
        id: 'ph-2',
        phoneNumber: '6045551234',
        description: 'Fijo casa',
        inUse: false,
        isPrimary: false,
        createdAt: NOW,
        updatedAt: NOW,
      },
    ],
    emails: [
      {
        id: 'em-1',
        email: 'contacto@ejemplo.com',
        description: 'Personal',
        inUse: true,
        isPrimary: true,
        createdAt: NOW,
        updatedAt: NOW,
      },
    ],
    residences: [
      {
        id: 'res-1',
        isAbroad: false,
        departmentId: 'Antioquia',
        cityId: 'Medellín',
        neighborhood: 'Laureles',
        address: 'Cra 76 # 44-12',
        description: 'Apto 302',
        isCurrent: true,
        createdAt: NOW,
        updatedAt: NOW,
      },
    ],
    jobs: [
      {
        id: 'job-1',
        departmentId: 'Antioquia',
        cityId: 'Medellín',
        neighborhood: 'El Poblado',
        address: 'Cll 10 # 43-30',
        employerName: 'Comercializadora El Roble S.A.S.',
        employerPhone: '6043001020',
        salary: 2800000,
        isActive: true,
        createdAt: NOW,
        updatedAt: NOW,
      },
    ],
    health: {
      id: 'hl-1',
      typeHealthRegimeId: 'Contributivo',
      typeHealthEntityId: 'SURA EPS',
      typeHealthAffiliateId: 'Cotizante',
      typeHealthStatusId: 'Activo',
      sisbenLevel: null,
      createdAt: NOW,
      updatedAt: NOW,
    },
    vehicles: [
      {
        id: 'veh-1',
        typeVehicleId: 'Automóvil',
        brand: 'Renault',
        model: 'Logan 2019',
        plate: 'ABC123',
        description: null,
        createdAt: NOW,
        updatedAt: NOW,
      },
    ],
    properties: [
      {
        id: 'prop-1',
        typePropertyId: 'Apartamento',
        departmentId: 'Antioquia',
        cityId: 'Medellín',
        neighborhood: 'Laureles',
        address: 'Cra 76 # 44-12 Apto 302',
        registrationNumber: '001-234567',
        description: null,
        createdAt: NOW,
        updatedAt: NOW,
      },
    ],
  };
};
