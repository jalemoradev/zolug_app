import type { CreateClientPayload } from '../types/clients.types';
import type { CreateCreditPayload } from '@/modules/credits/types/credits.types';
import type { CreateClientFormValues } from './createClient.schema';

/** '' → undefined para no enviar strings vacíos en campos opcionales. */
export const toOptionalText = (value: string): string | undefined => {
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
};

const copFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 2,
});

/** Previsualización COP de lo que el operador escribió (solo visual). */
export const formatCopPreview = (rawValue: string): string | null => {
  if (rawValue.trim() === '') return null;
  const numericValue = Number(rawValue);
  if (!Number.isFinite(numericValue)) return null;
  return copFormatter.format(numericValue);
};

export const isHealthSectionFilled = (
  health: CreateClientFormValues['health']
): boolean => Object.values(health).some((value) => value.trim() !== '');

export const isCreditSectionFilled = (
  credit: CreateClientFormValues['credit']
): boolean => Object.values(credit).some((value) => value.trim() !== '');

export const mapFormToClientPayload = (
  values: CreateClientFormValues
): CreateClientPayload => ({
  documentType: values.documentType,
  documentNumber: values.documentNumber,
  fullName: values.fullName.trim(),
  emails: values.emails.length
    ? values.emails.map((row) => ({
        email: row.email.trim(),
        description: toOptionalText(row.description),
        isPrimary: row.isPrimary,
      }))
    : undefined,
  phones: values.phones.length
    ? values.phones.map((row) => ({
        phoneNumber: row.phoneNumber,
        description: toOptionalText(row.description),
        isPrimary: row.isPrimary,
      }))
    : undefined,
  vehicles: values.vehicles.length
    ? values.vehicles.map((row) => ({
        typeVehicleId: row.typeVehicleId,
        brand: row.brand.trim(),
        model: row.model.trim(),
        plate: row.plate.trim(),
        description: toOptionalText(row.description),
      }))
    : undefined,
  properties: values.properties.length
    ? values.properties.map((row) => ({
        typePropertyId: row.typePropertyId,
        departmentId: row.departmentId,
        cityId: row.cityId,
        neighborhood: row.neighborhood.trim(),
        address: row.address.trim(),
        registrationNumber: toOptionalText(row.registrationNumber),
        description: toOptionalText(row.description),
      }))
    : undefined,
  residences: values.residences.length
    ? values.residences.map((row) => ({
        isAbroad: row.isAbroad,
        isCurrent: row.isCurrent,
        departmentId: toOptionalText(row.departmentId),
        cityId: toOptionalText(row.cityId),
        neighborhood: toOptionalText(row.neighborhood),
        address: toOptionalText(row.address),
        description: toOptionalText(row.description),
      }))
    : undefined,
  jobs: values.jobs.length
    ? values.jobs.map((row) => ({
        departmentId: row.departmentId,
        cityId: row.cityId,
        neighborhood: row.neighborhood.trim(),
        address: row.address.trim(),
        employerName: row.employerName.trim(),
        employerPhone: row.employerPhone,
        salary: Number(row.salary),
      }))
    : undefined,
  health: isHealthSectionFilled(values.health)
    ? {
        typeHealthRegimeId: values.health.typeHealthRegimeId,
        typeHealthEntityId: values.health.typeHealthEntityId,
        typeHealthAffiliateId: values.health.typeHealthAffiliateId,
        typeHealthStatusId: values.health.typeHealthStatusId,
        sisbenLevel: toOptionalText(values.health.sisbenLevel),
      }
    : undefined,
});

export const mapFormToCreditPayload = (
  credit: CreateClientFormValues['credit'],
  holderClientId: string
): CreateCreditPayload => ({
  creditNumber: credit.creditNumber,
  bankCode: credit.bankCode,
  holderClientId,
  dueDate: toOptionalText(credit.dueDate),
  entryDate: toOptionalText(credit.entryDate),
  branch: toOptionalText(credit.branch),
  dependency: toOptionalText(credit.dependency),
  capital: Number(credit.capital),
  total: Number(credit.total),
});
