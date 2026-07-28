import { useFormContext, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  useGetHealthAffiliates,
  useGetHealthEntities,
  useGetHealthRegimes,
  useGetHealthStatuses,
} from '@/modules/types/hooks/useTypes';
import { CatalogSelectField } from './CatalogSelectField';
import { SectionAccordionItem } from './SectionAccordionItem';
import { isHealthSectionFilled } from '../schemas/createClient.mapper';
import {
  CREATE_CLIENT_DEFAULT_VALUES,
  type CreateClientFormValues,
} from '../schemas/createClient.schema';

export const ClientHealthSection = (): React.JSX.Element => {
  const form = useFormContext<CreateClientFormValues>();
  const healthValues = useWatch({ control: form.control, name: 'health' });
  const isFilled = isHealthSectionFilled(healthValues);

  const { data: regimes, isLoading: isLoadingRegimes } = useGetHealthRegimes();
  const { data: entities, isLoading: isLoadingEntities } =
    useGetHealthEntities();
  const { data: affiliates, isLoading: isLoadingAffiliates } =
    useGetHealthAffiliates();
  const { data: statuses, isLoading: isLoadingStatuses } =
    useGetHealthStatuses();

  return (
    <SectionAccordionItem
      value="health"
      title="Salud"
      badgeLabel={isFilled ? 'Diligenciada' : undefined}
    >
      <p className="text-sm text-muted-foreground">
        Si diligencia cualquier campo, régimen, EPS, tipo de afiliado y estado
        pasan a ser obligatorios.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <CatalogSelectField
          name="health.typeHealthRegimeId"
          label="Régimen"
          placeholder="Régimen de salud"
          items={regimes}
          isLoading={isLoadingRegimes}
        />
        <CatalogSelectField
          name="health.typeHealthEntityId"
          label="EPS"
          placeholder="Entidad de salud"
          items={entities}
          isLoading={isLoadingEntities}
        />
        <CatalogSelectField
          name="health.typeHealthAffiliateId"
          label="Tipo de afiliado"
          placeholder="Tipo de afiliado"
          items={affiliates}
          isLoading={isLoadingAffiliates}
        />
        <CatalogSelectField
          name="health.typeHealthStatusId"
          label="Estado"
          placeholder="Estado de la afiliación"
          items={statuses}
          isLoading={isLoadingStatuses}
        />
        <FormField
          control={form.control}
          name="health.sisbenLevel"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nivel Sisbén</FormLabel>
              <FormControl>
                <Input placeholder="B2 (opcional)" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      {isFilled && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() =>
            form.setValue('health', CREATE_CLIENT_DEFAULT_VALUES.health)
          }
        >
          Limpiar información de salud
        </Button>
      )}
    </SectionAccordionItem>
  );
};
