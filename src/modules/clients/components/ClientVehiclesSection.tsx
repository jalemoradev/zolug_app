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
import { useGetVehicleTypes } from '@/modules/types/hooks/useTypes';
import { ArrayItemShell } from './ArrayItemShell';
import { CatalogSelectField } from './CatalogSelectField';
import { SectionAccordionItem } from './SectionAccordionItem';
import {
  EMPTY_VEHICLE_ROW,
  type CreateClientFormValues,
} from '../schemas/createClient.schema';

export const ClientVehiclesSection = (): React.JSX.Element => {
  const form = useFormContext<CreateClientFormValues>();
  const vehicles = useFieldArray({ control: form.control, name: 'vehicles' });
  const { data: vehicleTypes, isLoading } = useGetVehicleTypes();

  return (
    <SectionAccordionItem
      value="vehicles"
      title="Vehículos"
      badgeLabel={
        vehicles.fields.length > 0 ? String(vehicles.fields.length) : undefined
      }
    >
      {vehicles.fields.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Sin vehículos registrados.
        </p>
      )}

      {vehicles.fields.map((row, index) => (
        <ArrayItemShell
          key={row.id}
          title={`Vehículo ${index + 1}`}
          onRemove={() => vehicles.remove(index)}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <CatalogSelectField
              name={`vehicles.${index}.typeVehicleId`}
              label="Tipo de vehículo"
              placeholder="Tipo de vehículo"
              items={vehicleTypes}
              isLoading={isLoading}
            />
            <FormField
              control={form.control}
              name={`vehicles.${index}.plate`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Placa</FormLabel>
                  <FormControl>
                    <Input placeholder="ABC123" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name={`vehicles.${index}.brand`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Marca</FormLabel>
                  <FormControl>
                    <Input placeholder="Chevrolet, Yamaha..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name={`vehicles.${index}.model`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Modelo</FormLabel>
                  <FormControl>
                    <Input placeholder="Spark GT 2018" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name={`vehicles.${index}.description`}
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Estado, uso, observaciones..."
                      {...field}
                    />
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
        onClick={() => vehicles.append(EMPTY_VEHICLE_ROW)}
      >
        <Plus className="size-4" />
        Agregar vehículo
      </Button>
    </SectionAccordionItem>
  );
};
