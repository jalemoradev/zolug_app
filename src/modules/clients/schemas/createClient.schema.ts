import { z } from 'zod';
import { documentTypeSchema } from '@/lib/validators';

// Reglas espejo del backend (CreateClientDto / CreateCreditDto).
const DOCUMENT_NUMBER_REGEX = /^\d{5,15}$/;
const PHONE_REGEX = /^\d{7,10}$/;
const DIGITS_ONLY_REGEX = /^\d+$/;
// Dinero: entero o hasta 2 decimales. Es plata: nada de notación libre.
const MONEY_REGEX = /^\d+(\.\d{1,2})?$/;

const REQUIRED_IF_NOT_ABROAD =
  'Obligatorio si el cliente no vive en el exterior';

/** String opcional que, si viene, debe ser dinero válido. */
const optionalMoneyField = z
  .string()
  .refine((value) => value === '' || MONEY_REGEX.test(value), {
    message: 'Monto inválido: solo números y hasta 2 decimales',
  });

// Sub-schemas exportados: los reutilizan los formularios inline del
// perfil editable (F2 Gestión) además del formulario de creación.
export const emailRowSchema = z.object({
  email: z
    .string()
    .min(1, 'El correo es obligatorio')
    .email('Correo electrónico inválido'),
  description: z.string(),
  isPrimary: z.boolean(),
});

export const phoneRowSchema = z.object({
  phoneNumber: z
    .string()
    .regex(PHONE_REGEX, 'El teléfono debe tener entre 7 y 10 dígitos'),
  description: z.string(),
  isPrimary: z.boolean(),
});

export const vehicleRowSchema = z.object({
  typeVehicleId: z.string().min(1, 'Seleccione el tipo de vehículo'),
  brand: z.string().min(1, 'La marca es obligatoria'),
  model: z.string().min(1, 'El modelo es obligatorio'),
  plate: z.string().min(1, 'La placa es obligatoria'),
  description: z.string(),
});

export const propertyRowSchema = z.object({
  typePropertyId: z.string().min(1, 'Seleccione el tipo de propiedad'),
  departmentId: z.string().min(1, 'Seleccione el departamento'),
  cityId: z.string().min(1, 'Seleccione la ciudad'),
  neighborhood: z.string().min(1, 'El barrio es obligatorio'),
  address: z.string().min(1, 'La dirección es obligatoria'),
  registrationNumber: z
    .string()
    .max(30, 'La matrícula inmobiliaria no puede superar 30 caracteres'),
  description: z.string(),
});

export const residenceRowSchema = z
  .object({
    isAbroad: z.boolean(),
    isCurrent: z.boolean(),
    departmentId: z.string(),
    cityId: z.string(),
    neighborhood: z.string(),
    address: z.string(),
    description: z.string(),
  })
  .superRefine((residence, ctx) => {
    if (residence.isAbroad) return;
    if (!residence.departmentId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['departmentId'],
        message: REQUIRED_IF_NOT_ABROAD,
      });
    }
    if (!residence.cityId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['cityId'],
        message: REQUIRED_IF_NOT_ABROAD,
      });
    }
    if (!residence.address) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['address'],
        message: REQUIRED_IF_NOT_ABROAD,
      });
    }
  });

export const jobRowSchema = z.object({
  departmentId: z.string().min(1, 'Seleccione el departamento'),
  cityId: z.string().min(1, 'Seleccione la ciudad'),
  neighborhood: z.string().min(1, 'El barrio es obligatorio'),
  address: z.string().min(1, 'La dirección es obligatoria'),
  employerName: z.string().min(1, 'El empleador es obligatorio'),
  employerPhone: z
    .string()
    .regex(PHONE_REGEX, 'El teléfono debe tener entre 7 y 10 dígitos'),
  salary: z.string().regex(MONEY_REGEX, 'Salario inválido: solo números'),
});

// Salud: toda opcional, pero si se toca cualquier campo, los 4 selects
// pasan a ser obligatorios (el backend exige los 4 IDs juntos).
export const healthSchema = z
  .object({
    typeHealthRegimeId: z.string(),
    typeHealthEntityId: z.string(),
    typeHealthAffiliateId: z.string(),
    typeHealthStatusId: z.string(),
    sisbenLevel: z.string(),
  })
  .superRefine((health, ctx) => {
    const isAnyFieldFilled = Object.values(health).some(
      (value) => value !== ''
    );
    if (!isAnyFieldFilled) return;

    const requiredSelects = [
      'typeHealthRegimeId',
      'typeHealthEntityId',
      'typeHealthAffiliateId',
      'typeHealthStatusId',
    ] as const;

    for (const selectName of requiredSelects) {
      if (!health[selectName]) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [selectName],
          message: 'Obligatorio si diligencia la información de salud',
        });
      }
    }
  });

// Crédito: sección opcional completa. Si se diligencia CUALQUIER campo,
// número, banco, capital y total pasan a ser obligatorios.
const creditSchema = z
  .object({
    // Reason: puede empezar por 0 — SIEMPRE string, nunca number.
    creditNumber: z
      .string()
      .refine((value) => value === '' || DIGITS_ONLY_REGEX.test(value), {
        message: 'El número de crédito solo admite dígitos',
      }),
    bankCode: z.string(),
    dueDate: z.string(),
    entryDate: z.string(),
    branch: z.string(),
    dependency: z.string(),
    capital: optionalMoneyField,
    total: optionalMoneyField,
  })
  .superRefine((credit, ctx) => {
    const isAnyFieldFilled = Object.values(credit).some(
      (value) => value !== ''
    );
    if (!isAnyFieldFilled) return;

    const requiredWhenFilled = [
      ['creditNumber', 'El número de crédito es obligatorio'],
      ['bankCode', 'Seleccione el banco'],
      ['capital', 'El capital es obligatorio'],
      ['total', 'El total es obligatorio'],
    ] as const;

    for (const [fieldName, message] of requiredWhenFilled) {
      if (!credit[fieldName]) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [fieldName],
          message,
        });
      }
    }
  });

export const createClientSchema = z.object({
  documentType: documentTypeSchema,
  documentNumber: z
    .string()
    .regex(DOCUMENT_NUMBER_REGEX, 'El documento debe tener entre 5 y 15 dígitos'),
  fullName: z.string().trim().min(3, 'El nombre completo es obligatorio'),
  emails: z.array(emailRowSchema),
  phones: z.array(phoneRowSchema),
  vehicles: z.array(vehicleRowSchema),
  properties: z.array(propertyRowSchema),
  residences: z.array(residenceRowSchema),
  jobs: z.array(jobRowSchema),
  health: healthSchema,
  credit: creditSchema,
});

export type CreateClientFormValues = z.infer<typeof createClientSchema>;

// Tipos de fila individuales para los formularios inline del perfil editable.
export type EmailRowValues = z.infer<typeof emailRowSchema>;
export type PhoneRowValues = z.infer<typeof phoneRowSchema>;
export type VehicleRowValues = z.infer<typeof vehicleRowSchema>;
export type PropertyRowValues = z.infer<typeof propertyRowSchema>;
export type ResidenceRowValues = z.infer<typeof residenceRowSchema>;
export type JobRowValues = z.infer<typeof jobRowSchema>;
export type HealthFormValues = z.infer<typeof healthSchema>;

// ── Valores por defecto de cada fila dinámica y del formulario completo ──

export const EMPTY_EMAIL_ROW: CreateClientFormValues['emails'][number] = {
  email: '',
  description: '',
  isPrimary: false,
};

export const EMPTY_PHONE_ROW: CreateClientFormValues['phones'][number] = {
  phoneNumber: '',
  description: '',
  isPrimary: false,
};

export const EMPTY_VEHICLE_ROW: CreateClientFormValues['vehicles'][number] = {
  typeVehicleId: '',
  brand: '',
  model: '',
  plate: '',
  description: '',
};

export const EMPTY_PROPERTY_ROW: CreateClientFormValues['properties'][number] =
  {
    typePropertyId: '',
    departmentId: '',
    cityId: '',
    neighborhood: '',
    address: '',
    registrationNumber: '',
    description: '',
  };

export const EMPTY_RESIDENCE_ROW: CreateClientFormValues['residences'][number] =
  {
    isAbroad: false,
    isCurrent: false,
    departmentId: '',
    cityId: '',
    neighborhood: '',
    address: '',
    description: '',
  };

export const EMPTY_JOB_ROW: CreateClientFormValues['jobs'][number] = {
  departmentId: '',
  cityId: '',
  neighborhood: '',
  address: '',
  employerName: '',
  employerPhone: '',
  salary: '',
};

export const EMPTY_HEALTH_VALUES: HealthFormValues = {
  typeHealthRegimeId: '',
  typeHealthEntityId: '',
  typeHealthAffiliateId: '',
  typeHealthStatusId: '',
  sisbenLevel: '',
};

export const CREATE_CLIENT_DEFAULT_VALUES: CreateClientFormValues = {
  documentType: 'CC',
  documentNumber: '',
  fullName: '',
  emails: [],
  phones: [],
  vehicles: [],
  properties: [],
  residences: [],
  jobs: [],
  health: EMPTY_HEALTH_VALUES,
  credit: {
    creditNumber: '',
    bankCode: '',
    dueDate: '',
    entryDate: '',
    branch: '',
    dependency: '',
    capital: '',
    total: '',
  },
};
