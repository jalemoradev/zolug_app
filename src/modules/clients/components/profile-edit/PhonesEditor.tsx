import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  useAddClientPhone,
  useUpdateClientPhone,
} from '../../hooks/useClientSatellites';
import { toOptionalText } from '../../schemas/createClient.mapper';
import {
  EMPTY_PHONE_ROW,
  phoneRowSchema,
  type PhoneRowValues,
} from '../../schemas/createClient.schema';
import type { ClientPhone, CreateClientPhone } from '../../types/clients.types';
import { InlineEntityForm } from './InlineEntityForm';
import { CheckboxRowField, TextRowField } from './RowFormFields';

const toPhonePayload = (values: PhoneRowValues): CreateClientPhone => ({
  phoneNumber: values.phoneNumber,
  description: toOptionalText(values.description),
  isPrimary: values.isPrimary,
});

interface PhoneFormProps {
  clientId: string;
  phone: ClientPhone | null;
  onClose: () => void;
}

export const PhoneForm = ({ clientId, phone, onClose }: PhoneFormProps): React.JSX.Element => {
  const form = useForm<PhoneRowValues>({
    resolver: zodResolver(phoneRowSchema),
    defaultValues: phone
      ? {
          phoneNumber: phone.phoneNumber,
          description: phone.description ?? '',
          isPrimary: phone.isPrimary,
        }
      : EMPTY_PHONE_ROW,
  });
  const addPhone = useAddClientPhone(clientId);
  const updatePhone = useUpdateClientPhone(clientId);
  const isSaving = addPhone.isPending || updatePhone.isPending;

  const handleSubmit = (values: PhoneRowValues): void => {
    const payload = toPhonePayload(values);
    if (phone) {
      updatePhone.mutate({ itemId: phone.id, payload }, { onSuccess: onClose });
      return;
    }
    addPhone.mutate(payload, { onSuccess: onClose });
  };

  return (
    <InlineEntityForm
      form={form}
      title={phone ? 'Editar teléfono' : 'Nuevo teléfono'}
      isSaving={isSaving}
      onSubmit={handleSubmit}
      onCancel={onClose}
    >
      <div className="grid gap-4">
        <TextRowField
          name="phoneNumber"
          label="Número de teléfono"
          placeholder="Entre 7 y 10 dígitos"
          inputMode="numeric"
        />
        <TextRowField
          name="description"
          label="Descripción"
          placeholder="Celular, casa, trabajo..."
        />
        <CheckboxRowField name="isPrimary" label="Teléfono principal" />
      </div>
    </InlineEntityForm>
  );
};
