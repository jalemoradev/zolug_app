import { Plus } from 'lucide-react';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { ArrayItemShell } from './ArrayItemShell';
import { LocationFields } from './LocationFields';
import { SectionAccordionItem } from './SectionAccordionItem';
import {
  EMPTY_RESIDENCE_ROW,
  type CreateClientFormValues,
} from '../schemas/createClient.schema';

interface ResidenceRowProps {
  index: number;
  onRemove: () => void;
}

const ResidenceRow = ({
  index,
  onRemove,
}: ResidenceRowProps): React.JSX.Element => {
  const form = useFormContext<CreateClientFormValues>();
  const isAbroad = useWatch({
    control: form.control,
    name: `residences.${index}.isAbroad`,
  });

  return (
    <ArrayItemShell title={`Residencia ${index + 1}`} onRemove={onRemove}>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <FormField
          control={form.control}
          name={`residences.${index}.isAbroad`}
          render={({ field }) => (
            <FormItem className="flex flex-row items-center gap-2 space-y-0">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => {
                    field.onChange(checked === true);
                    if (checked === true) {
                      // En el exterior no aplican departamento ni ciudad.
                      form.setValue(`residences.${index}.departmentId`, '');
                      form.setValue(`residences.${index}.cityId`, '');
                    }
                  }}
                />
              </FormControl>
              <FormLabel className="font-normal">Vive en el exterior</FormLabel>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`residences.${index}.isCurrent`}
          render={({ field }) => (
            <FormItem className="flex flex-row items-center gap-2 space-y-0">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <FormLabel className="font-normal">Residencia actual</FormLabel>
            </FormItem>
          )}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {!isAbroad && (
          <LocationFields
            departmentName={`residences.${index}.departmentId`}
            cityName={`residences.${index}.cityId`}
          />
        )}
        <FormField
          control={form.control}
          name={`residences.${index}.neighborhood`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Barrio</FormLabel>
              <FormControl>
                <Input placeholder="Barrio o sector" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`residences.${index}.address`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Dirección</FormLabel>
              <FormControl>
                <Input
                  placeholder={
                    isAbroad
                      ? 'Dirección en el exterior (opcional)'
                      : 'Calle 10 # 5-23'
                  }
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`residences.${index}.description`}
          render={({ field }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel>Descripción</FormLabel>
              <FormControl>
                <Input
                  placeholder="País, referencias, observaciones..."
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </ArrayItemShell>
  );
};

export const ClientResidencesSection = (): React.JSX.Element => {
  const form = useFormContext<CreateClientFormValues>();
  const residences = useFieldArray({
    control: form.control,
    name: 'residences',
  });

  return (
    <SectionAccordionItem
      value="residences"
      title="Residencias"
      badgeLabel={
        residences.fields.length > 0
          ? String(residences.fields.length)
          : undefined
      }
    >
      {residences.fields.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Sin residencias registradas.
        </p>
      )}

      {residences.fields.map((row, index) => (
        <ResidenceRow
          key={row.id}
          index={index}
          onRemove={() => residences.remove(index)}
        />
      ))}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => residences.append(EMPTY_RESIDENCE_ROW)}
      >
        <Plus className="size-4" />
        Agregar residencia
      </Button>
    </SectionAccordionItem>
  );
};
