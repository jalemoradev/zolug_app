import { Badge } from '@/components/ui/badge';
import {
  useUpdateClientEmail,
  useUpdateClientPhone,
} from '../../hooks/useClientSatellites';
import type {
  ClientDetail,
  CreateClientEmail,
  CreateClientPhone,
} from '../../types/clients.types';
import { ContactEditRow } from '../profile-edit/ContactEditRow';
import { EmailForm } from '../profile-edit/EmailsEditor';
import { PhoneForm } from '../profile-edit/PhonesEditor';
import { DrawerListSection } from './DrawerListSection';
import { sectionByKey } from './sections';

// Contenido del drawer para Teléfonos y Correos: fila con toggles rápidos
// "En uso"/"Principal" en modo editable (D5 — la baja lógica del asesor),
// fila de solo lectura en modo consulta.

interface ContactReadRowProps {
  value: string;
  description: string | null;
  inUse: boolean;
  isPrimary: boolean;
}

const ContactReadRow = ({
  value,
  description,
  inUse,
  isPrimary,
}: ContactReadRowProps): React.JSX.Element => (
  <div>
    <div className="flex flex-wrap items-center gap-2">
      <span className="break-all text-sm font-medium tabular-nums">{value}</span>
      {isPrimary ? <Badge>Principal</Badge> : null}
      {!inUse ? <Badge variant="secondary">Fuera de uso</Badge> : null}
    </div>
    {description ? (
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    ) : null}
  </div>
);

interface ContactSectionProps {
  client: ClientDetail;
  editable: boolean;
}

export const PhonesDrawerSection = ({
  client,
  editable,
}: ContactSectionProps): React.JSX.Element => {
  const definition = sectionByKey('phones');
  const updatePhone = useUpdateClientPhone(client.id);

  // Solo la fila cuyo toggle está guardando muestra spinner.
  const savingItemId = updatePhone.isPending
    ? (updatePhone.variables?.itemId ?? null)
    : null;

  const togglePhone = (
    phoneId: string,
    payload: Partial<CreateClientPhone>
  ): void => updatePhone.mutate({ itemId: phoneId, payload });

  return (
    <DrawerListSection
      items={client.phones}
      editable={editable}
      emptyMessage={definition.emptyMessage}
      newLabel={definition.newLabel ?? ''}
      renderItemDetails={(phone) => (
        <ContactReadRow
          value={phone.phoneNumber}
          description={phone.description}
          inUse={phone.inUse}
          isPrimary={phone.isPrimary}
        />
      )}
      renderEditableRow={(phone, requestEdit) => (
        <ContactEditRow
          value={phone.phoneNumber}
          description={phone.description}
          inUse={phone.inUse}
          isPrimary={phone.isPrimary}
          isSaving={savingItemId === phone.id}
          onToggleInUse={(checked) => togglePhone(phone.id, { inUse: checked })}
          onTogglePrimary={(checked) =>
            togglePhone(phone.id, { isPrimary: checked })
          }
          onEdit={requestEdit}
        />
      )}
      renderForm={(phone, closeForm) => (
        <PhoneForm clientId={client.id} phone={phone} onClose={closeForm} />
      )}
    />
  );
};

export const EmailsDrawerSection = ({
  client,
  editable,
}: ContactSectionProps): React.JSX.Element => {
  const definition = sectionByKey('emails');
  const updateEmail = useUpdateClientEmail(client.id);

  const savingItemId = updateEmail.isPending
    ? (updateEmail.variables?.itemId ?? null)
    : null;

  const toggleEmail = (
    emailId: string,
    payload: Partial<CreateClientEmail>
  ): void => updateEmail.mutate({ itemId: emailId, payload });

  return (
    <DrawerListSection
      items={client.emails}
      editable={editable}
      emptyMessage={definition.emptyMessage}
      newLabel={definition.newLabel ?? ''}
      renderItemDetails={(email) => (
        <ContactReadRow
          value={email.email}
          description={email.description}
          inUse={email.inUse}
          isPrimary={email.isPrimary}
        />
      )}
      renderEditableRow={(email, requestEdit) => (
        <ContactEditRow
          value={email.email}
          description={email.description}
          inUse={email.inUse}
          isPrimary={email.isPrimary}
          isSaving={savingItemId === email.id}
          onToggleInUse={(checked) => toggleEmail(email.id, { inUse: checked })}
          onTogglePrimary={(checked) =>
            toggleEmail(email.id, { isPrimary: checked })
          }
          onEdit={requestEdit}
        />
      )}
      renderForm={(email, closeForm) => (
        <EmailForm clientId={client.id} email={email} onClose={closeForm} />
      )}
    />
  );
};
