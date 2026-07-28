import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import {
  useGetHealthAffiliates,
  useGetHealthEntities,
  useGetHealthRegimes,
  useGetHealthStatuses,
} from '@/modules/types/hooks/useTypes';
import { usePutClientHealth } from '../../hooks/useClientSatellites';
import {
  isHealthSectionFilled,
  toOptionalText,
} from '../../schemas/createClient.mapper';
import {
  EMPTY_HEALTH_VALUES,
  healthSchema,
  type HealthFormValues,
} from '../../schemas/createClient.schema';
import type { ClientHealth } from '../../types/clients.types';
import { InlineEntityForm } from './InlineEntityForm';
import { CatalogSelectRowField, TextRowField } from './RowFormFields';

interface HealthFormProps {
  clientId: string;
  health: ClientHealth | null;
  onClose: () => void;
}

export const HealthForm = ({
  clientId,
  health,
  onClose,
}: HealthFormProps): React.JSX.Element => {
  const form = useForm<HealthFormValues>({
    resolver: zodResolver(healthSchema),
    defaultValues: health
      ? {
          typeHealthRegimeId: health.typeHealthRegimeId,
          typeHealthEntityId: health.typeHealthEntityId,
          typeHealthAffiliateId: health.typeHealthAffiliateId,
          typeHealthStatusId: health.typeHealthStatusId,
          sisbenLevel: health.sisbenLevel ?? '',
        }
      : EMPTY_HEALTH_VALUES,
  });
  const { data: regimes, isLoading: isLoadingRegimes } = useGetHealthRegimes();
  const { data: entities, isLoading: isLoadingEntities } = useGetHealthEntities();
  const { data: affiliates, isLoading: isLoadingAffiliates } =
    useGetHealthAffiliates();
  const { data: statuses, isLoading: isLoadingStatuses } = useGetHealthStatuses();
  const putHealth = usePutClientHealth(clientId);

  const handleSubmit = (values: HealthFormValues): void => {
    // El PUT del backend exige los 4 catálogos: un formulario vacío no se envía.
    if (!isHealthSectionFilled(values)) {
      toast.error('Diligencie la información de salud antes de guardar');
      return;
    }
    putHealth.mutate(
      {
        typeHealthRegimeId: values.typeHealthRegimeId,
        typeHealthEntityId: values.typeHealthEntityId,
        typeHealthAffiliateId: values.typeHealthAffiliateId,
        typeHealthStatusId: values.typeHealthStatusId,
        sisbenLevel: toOptionalText(values.sisbenLevel),
      },
      { onSuccess: onClose }
    );
  };

  return (
    <InlineEntityForm
      form={form}
      title={health ? 'Editar información de salud' : 'Nueva información de salud'}
      isSaving={putHealth.isPending}
      onSubmit={handleSubmit}
      onCancel={onClose}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <CatalogSelectRowField
          name="typeHealthRegimeId"
          label="Régimen"
          placeholder="Régimen de salud"
          items={regimes}
          isLoading={isLoadingRegimes}
        />
        <CatalogSelectRowField
          name="typeHealthEntityId"
          label="Entidad (EPS)"
          placeholder="Entidad de salud"
          items={entities}
          isLoading={isLoadingEntities}
        />
        <CatalogSelectRowField
          name="typeHealthAffiliateId"
          label="Tipo de afiliado"
          placeholder="Tipo de afiliado"
          items={affiliates}
          isLoading={isLoadingAffiliates}
        />
        <CatalogSelectRowField
          name="typeHealthStatusId"
          label="Estado"
          placeholder="Estado de afiliación"
          items={statuses}
          isLoading={isLoadingStatuses}
        />
        <TextRowField
          name="sisbenLevel"
          label="Nivel Sisbén"
          placeholder="Opcional"
        />
      </div>
    </InlineEntityForm>
  );
};
