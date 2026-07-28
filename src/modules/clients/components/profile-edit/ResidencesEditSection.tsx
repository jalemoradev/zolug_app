import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  useAddClientResidence,
  useUpdateClientResidence,
} from '../../hooks/useClientSatellites';
import { toOptionalText } from '../../schemas/createClient.mapper';
import {
  EMPTY_RESIDENCE_ROW,
  residenceRowSchema,
  type ResidenceRowValues,
} from '../../schemas/createClient.schema';
import type {
  ClientResidence,
  CreateClientResidence,
} from '../../types/clients.types';
import { InlineEntityForm } from './InlineEntityForm';
import {
  CheckboxRowField,
  LocationRowFields,
  TextRowField,
} from './RowFormFields';

const toResidencePayload = (
  values: ResidenceRowValues
): CreateClientResidence => ({
  isAbroad: values.isAbroad,
  isCurrent: values.isCurrent,
  departmentId: toOptionalText(values.departmentId),
  cityId: toOptionalText(values.cityId),
  neighborhood: toOptionalText(values.neighborhood),
  address: toOptionalText(values.address),
  description: toOptionalText(values.description),
});

interface ResidenceFormProps {
  clientId: string;
  residence: ClientResidence | null;
  onClose: () => void;
}

export const ResidenceForm = ({
  clientId,
  residence,
  onClose,
}: ResidenceFormProps): React.JSX.Element => {
  const form = useForm<ResidenceRowValues>({
    resolver: zodResolver(residenceRowSchema),
    defaultValues: residence
      ? {
          isAbroad: residence.isAbroad,
          isCurrent: residence.isCurrent,
          departmentId: residence.departmentId ?? '',
          cityId: residence.cityId ?? '',
          neighborhood: residence.neighborhood ?? '',
          address: residence.address ?? '',
          description: residence.description ?? '',
        }
      : EMPTY_RESIDENCE_ROW,
  });
  const addResidence = useAddClientResidence(clientId);
  const updateResidence = useUpdateClientResidence(clientId);
  const isSaving = addResidence.isPending || updateResidence.isPending;

  const handleSubmit = (values: ResidenceRowValues): void => {
    const payload = toResidencePayload(values);
    if (residence) {
      updateResidence.mutate(
        { itemId: residence.id, payload },
        { onSuccess: onClose }
      );
      return;
    }
    addResidence.mutate(payload, { onSuccess: onClose });
  };

  return (
    <InlineEntityForm
      form={form}
      title={residence ? 'Editar residencia' : 'Nueva residencia'}
      isSaving={isSaving}
      onSubmit={handleSubmit}
      onCancel={onClose}
    >
      <div className="flex flex-wrap gap-x-6 gap-y-1">
        <CheckboxRowField name="isCurrent" label="Residencia actual" />
        <CheckboxRowField name="isAbroad" label="Vive en el exterior" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <LocationRowFields />
        <TextRowField name="neighborhood" label="Barrio" placeholder="Barrio" />
        <TextRowField name="address" label="Dirección" placeholder="Dirección" />
        <TextRowField
          name="description"
          label="Descripción"
          placeholder="Opcional"
        />
      </div>
    </InlineEntityForm>
  );
};
