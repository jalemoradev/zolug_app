import { useFormContext, useWatch, type FieldPath } from 'react-hook-form';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useGetCities, useGetDepartments } from '@/modules/types/hooks/useTypes';
import type { CreateClientFormValues } from '../schemas/createClient.schema';

interface LocationFieldsProps {
  departmentName: FieldPath<CreateClientFormValues>;
  cityName: FieldPath<CreateClientFormValues>;
}

/**
 * Par departamento → ciudad en cascada. Al cambiar el departamento se
 * resetea la ciudad y se cargan solo las ciudades de ese departamento.
 */
export const LocationFields = ({
  departmentName,
  cityName,
}: LocationFieldsProps): React.JSX.Element => {
  const form = useFormContext<CreateClientFormValues>();
  const selectedDepartmentId = useWatch({
    control: form.control,
    name: departmentName,
  }) as string;

  const { data: departments, isLoading: isLoadingDepartments } =
    useGetDepartments();
  const { data: cities, isLoading: isLoadingCities } = useGetCities(
    selectedDepartmentId || undefined
  );

  return (
    <>
      <FormField
        control={form.control}
        name={departmentName}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Departamento</FormLabel>
            <Select
              value={field.value as string}
              onValueChange={(value) => {
                field.onChange(value);
                // La ciudad anterior pertenece a otro departamento: se limpia.
                form.setValue(cityName, '');
              }}
              disabled={isLoadingDepartments}
            >
              <FormControl>
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={
                      isLoadingDepartments ? 'Cargando...' : 'Departamento'
                    }
                  />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {(departments ?? []).map((department) => (
                  <SelectItem key={department.id} value={department.id}>
                    {department.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name={cityName}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Ciudad</FormLabel>
            <Select
              value={field.value as string}
              onValueChange={field.onChange}
              disabled={!selectedDepartmentId || isLoadingCities}
            >
              <FormControl>
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={
                      !selectedDepartmentId
                        ? 'Elija primero el departamento'
                        : isLoadingCities
                          ? 'Cargando...'
                          : 'Ciudad'
                    }
                  />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {(cities ?? []).map((city) => (
                  <SelectItem key={city.id} value={city.id}>
                    {city.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
};
