import type { ClientCatalogLabels } from '../hooks/useClientCatalogLabels';
import type { ClientHealth } from '../types/clients.types';
import { labelFor, ProfileField } from './ClientProfileFields';

interface ClientHealthDetailsProps {
  health: ClientHealth;
  labels: ClientCatalogLabels;
}

/** Grilla dt/dd de la información de salud (perfil solo lectura y editable). */
export const ClientHealthDetails = ({
  health,
  labels,
}: ClientHealthDetailsProps): React.JSX.Element => (
  <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    <ProfileField
      label="Régimen"
      value={labelFor(labels.healthRegimes, health.typeHealthRegimeId)}
    />
    <ProfileField
      label="Entidad (EPS)"
      value={labelFor(labels.healthEntities, health.typeHealthEntityId)}
    />
    <ProfileField
      label="Tipo de afiliado"
      value={labelFor(labels.healthAffiliates, health.typeHealthAffiliateId)}
    />
    <ProfileField
      label="Estado"
      value={labelFor(labels.healthStatuses, health.typeHealthStatusId)}
    />
    <ProfileField label="Nivel Sisbén" value={health.sisbenLevel} />
  </dl>
);
