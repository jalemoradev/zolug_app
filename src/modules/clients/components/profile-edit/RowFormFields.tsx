import { useFormContext, useWatch } from 'react-hook-form';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useGetCities, useGetDepartments } from '@/modules/types/hooks/useTypes';
import type { CatalogItem } from '@/modules/types/types/types.types';

// Campos RHF genéricos para los formularios inline del perfil editable.
// Operan sobre el FormProvider del formulario de fila (InlineEntityForm),
// por eso se tipan estructuralmente con Record<string, ...>.

interface TextRowFieldProps {
  name: string;
  label: string;
  placeholder?: string;
  inputMode?: 'text' | 'numeric' | 'email' | 'decimal';
  type?: string;
}

export const TextRowField = ({
  name,
  label,
  placeholder,
  inputMode,
  type,
}: TextRowFieldProps): React.JSX.Element => {
  const form = useFormContext<Record<string, string>>();

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input
              type={type}
              inputMode={inputMode}
              placeholder={placeholder}
              {...field}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

interface CheckboxRowFieldProps {
  name: string;
  label: string;
}

export const CheckboxRowField = ({
  name,
  label,
}: CheckboxRowFieldProps): React.JSX.Element => {
  const form = useFormContext<Record<string, boolean>>();

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-row items-center gap-2 space-y-0 py-1">
          <FormControl>
            <Checkbox
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(checked === true)}
            />
          </FormControl>
          <FormLabel className="font-normal">{label}</FormLabel>
        </FormItem>
      )}
    />
  );
};

interface CatalogSelectRowFieldProps {
  name: string;
  label: string;
  placeholder: string;
  items: CatalogItem[] | undefined;
  isLoading: boolean;
}

export const CatalogSelectRowField = ({
  name,
  label,
  placeholder,
  items,
  isLoading,
}: CatalogSelectRowFieldProps): React.JSX.Element => {
  const form = useFormContext<Record<string, string>>();

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <Select
            value={field.value}
            onValueChange={field.onChange}
            disabled={isLoading}
          >
            <FormControl>
              <SelectTrigger className="w-full">
                <SelectValue
                  placeholder={isLoading ? 'Cargando...' : placeholder}
                />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {(items ?? []).map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

// Los tres formularios con ubicación (propiedad, residencia, trabajo)
// nombran sus campos exactamente departmentId/cityId.
interface LocationRowValues {
  departmentId: string;
  cityId: string;
}

/** Par departamento → ciudad en cascada para formularios de fila. */
export const LocationRowFields = (): React.JSX.Element => {
  const form = useFormContext<LocationRowValues>();
  const selectedDepartmentId = useWatch({
    control: form.control,
    name: 'departmentId',
  });

  const { data: departments, isLoading: isLoadingDepartments } =
    useGetDepartments();
  const { data: cities, isLoading: isLoadingCities } = useGetCities(
    selectedDepartmentId || undefined
  );

  return (
    <>
      <FormField
        control={form.control}
        name="departmentId"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Departamento</FormLabel>
            <Select
              value={field.value}
              onValueChange={(value) => {
                field.onChange(value);
                // La ciudad anterior pertenece a otro departamento: se limpia.
                form.setValue('cityId', '');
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
        name="cityId"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Ciudad</FormLabel>
            <Select
              value={field.value}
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
