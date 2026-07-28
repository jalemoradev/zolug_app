import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  useAddClientEmail,
  useUpdateClientEmail,
} from '../../hooks/useClientSatellites';
import { toOptionalText } from '../../schemas/createClient.mapper';
import {
  EMPTY_EMAIL_ROW,
  emailRowSchema,
  type EmailRowValues,
} from '../../schemas/createClient.schema';
import type { ClientEmail, CreateClientEmail } from '../../types/clients.types';
import { InlineEntityForm } from './InlineEntityForm';
import { CheckboxRowField, TextRowField } from './RowFormFields';

const toEmailPayload = (values: EmailRowValues): CreateClientEmail => ({
  email: values.email.trim(),
  description: toOptionalText(values.description),
  isPrimary: values.isPrimary,
});

interface EmailFormProps {
  clientId: string;
  email: ClientEmail | null;
  onClose: () => void;
}

export const EmailForm = ({ clientId, email, onClose }: EmailFormProps): React.JSX.Element => {
  const form = useForm<EmailRowValues>({
    resolver: zodResolver(emailRowSchema),
    defaultValues: email
      ? {
          email: email.email,
          description: email.description ?? '',
          isPrimary: email.isPrimary,
        }
      : EMPTY_EMAIL_ROW,
  });
  const addEmail = useAddClientEmail(clientId);
  const updateEmail = useUpdateClientEmail(clientId);
  const isSaving = addEmail.isPending || updateEmail.isPending;

  const handleSubmit = (values: EmailRowValues): void => {
    const payload = toEmailPayload(values);
    if (email) {
      updateEmail.mutate({ itemId: email.id, payload }, { onSuccess: onClose });
      return;
    }
    addEmail.mutate(payload, { onSuccess: onClose });
  };

  return (
    <InlineEntityForm
      form={form}
      title={email ? 'Editar correo' : 'Nuevo correo'}
      isSaving={isSaving}
      onSubmit={handleSubmit}
      onCancel={onClose}
    >
      <div className="grid gap-4">
        <TextRowField
          name="email"
          label="Correo electrónico"
          placeholder="cliente@dominio.com"
          type="email"
          inputMode="email"
        />
        <TextRowField
          name="description"
          label="Descripción"
          placeholder="Personal, laboral..."
        />
        <CheckboxRowField name="isPrimary" label="Correo principal" />
      </div>
    </InlineEntityForm>
  );
};
