import { Plus } from 'lucide-react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useGetPropertyTypes } from '@/modules/types/hooks/useTypes';
import { ArrayItemShell } from './ArrayItemShell';
import { CatalogSelectField } from './CatalogSelectField';
import { LocationFields } from './LocationFields';
import { SectionAccordionItem } from './SectionAccordionItem';
import {
  EMPTY_PROPERTY_ROW,
  type CreateClientFormValues,
} from '../schemas/createClient.schema';

export const ClientPropertiesSection = (): React.JSX.Element => {
  const form = useFormContext<CreateClientFormValues>();
  const properties = useFieldArray({
    control: form.control,
    name: 'properties',
  });
  const { data: propertyTypes, isLoading } = useGetPropertyTypes();

  return (
    <SectionAccordionItem
      value="properties"
      title="Propiedades"
      badgeLabel={
        properties.fields.length > 0
          ? String(properties.fields.length)
          : undefined
      }
    >
      {properties.fields.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Sin propiedades registradas.
        </p>
      )}

      {properties.fields.map((row, index) => (
        <ArrayItemShell
          key={row.id}
          title={`Propiedad ${index + 1}`}
          onRemove={() => properties.remove(index)}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <CatalogSelectField
              name={`properties.${index}.typePropertyId`}
              label="Tipo de propiedad"
              placeholder="Tipo de propiedad"
              items={propertyTypes}
              isLoading={isLoading}
            />
            <FormField
              control={form.control}
              name={`properties.${index}.neighborhood`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Barrio</FormLabel>
                  <FormControl>
                    <Input placeholder="Barrio o vereda" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <LocationFields
              departmentName={`properties.${index}.departmentId`}
              cityName={`properties.${index}.cityId`}
            />
            <FormField
              control={form.control}
              name={`properties.${index}.address`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dirección</FormLabel>
                  <FormControl>
                    <Input placeholder="Calle 10 # 5-23" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name={`properties.${index}.registrationNumber`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Matrícula inmobiliaria</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: 294-12345" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name={`properties.${index}.description`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Input placeholder="Observaciones..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </ArrayItemShell>
      ))}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => properties.append(EMPTY_PROPERTY_ROW)}
      >
        <Plus className="size-4" />
        Agregar propiedad
      </Button>
    </SectionAccordionItem>
  );
};
