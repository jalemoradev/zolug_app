import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useGetPropertyTypes } from '@/modules/types/hooks/useTypes';
import {
  useAddClientProperty,
  useUpdateClientProperty,
} from '../../hooks/useClientSatellites';
import { toOptionalText } from '../../schemas/createClient.mapper';
import {
  EMPTY_PROPERTY_ROW,
  propertyRowSchema,
  type PropertyRowValues,
} from '../../schemas/createClient.schema';
import type {
  ClientProperty,
  CreateClientProperty,
} from '../../types/clients.types';
import { InlineEntityForm } from './InlineEntityForm';
import {
  CatalogSelectRowField,
  LocationRowFields,
  TextRowField,
} from './RowFormFields';

const toPropertyPayload = (values: PropertyRowValues): CreateClientProperty => ({
  typePropertyId: values.typePropertyId,
  departmentId: values.departmentId,
  cityId: values.cityId,
  neighborhood: values.neighborhood.trim(),
  address: values.address.trim(),
  registrationNumber: toOptionalText(values.registrationNumber),
  description: toOptionalText(values.description),
});

interface PropertyFormProps {
  clientId: string;
  property: ClientProperty | null;
  onClose: () => void;
}

export const PropertyForm = ({
  clientId,
  property,
  onClose,
}: PropertyFormProps): React.JSX.Element => {
  const form = useForm<PropertyRowValues>({
    resolver: zodResolver(propertyRowSchema),
    defaultValues: property
      ? {
          typePropertyId: property.typePropertyId,
          departmentId: property.departmentId,
          cityId: property.cityId,
          neighborhood: property.neighborhood,
          address: property.address,
          registrationNumber: property.registrationNumber ?? '',
          description: property.description ?? '',
        }
      : EMPTY_PROPERTY_ROW,
  });
  const { data: propertyTypes, isLoading: isLoadingPropertyTypes } =
    useGetPropertyTypes();
  const addProperty = useAddClientProperty(clientId);
  const updateProperty = useUpdateClientProperty(clientId);
  const isSaving = addProperty.isPending || updateProperty.isPending;

  const handleSubmit = (values: PropertyRowValues): void => {
    const payload = toPropertyPayload(values);
    if (property) {
      updateProperty.mutate(
        { itemId: property.id, payload },
        { onSuccess: onClose }
      );
      return;
    }
    addProperty.mutate(payload, { onSuccess: onClose });
  };

  return (
    <InlineEntityForm
      form={form}
      title={property ? 'Editar propiedad' : 'Nueva propiedad'}
      isSaving={isSaving}
      onSubmit={handleSubmit}
      onCancel={onClose}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <CatalogSelectRowField
          name="typePropertyId"
          label="Tipo de propiedad"
          placeholder="Tipo de propiedad"
          items={propertyTypes}
          isLoading={isLoadingPropertyTypes}
        />
        <LocationRowFields />
        <TextRowField name="neighborhood" label="Barrio" placeholder="Barrio" />
        <TextRowField name="address" label="Dirección" placeholder="Dirección" />
        <TextRowField
          name="registrationNumber"
          label="Matrícula inmobiliaria"
          placeholder="Ej: 294-12345"
        />
        <TextRowField
          name="description"
          label="Descripción"
          placeholder="Opcional"
        />
      </div>
    </InlineEntityForm>
  );
};
