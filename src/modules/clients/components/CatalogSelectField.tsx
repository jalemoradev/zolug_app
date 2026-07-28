import { useFormContext, type FieldPath } from 'react-hook-form';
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
import type { CatalogItem } from '@/modules/types/types/types.types';
import type { CreateClientFormValues } from '../schemas/createClient.schema';

interface CatalogSelectFieldProps {
  name: FieldPath<CreateClientFormValues>;
  label: string;
  placeholder: string;
  items: CatalogItem[] | undefined;
  isLoading: boolean;
  /** Qué campo del catálogo se envía como valor. Bancos usan 'code'. */
  valueKey?: 'id' | 'code';
}

/** Select de catálogo (bancos, tipos de vehículo, salud...) integrado a RHF. */
export const CatalogSelectField = ({
  name,
  label,
  placeholder,
  items,
  isLoading,
  valueKey = 'id',
}: CatalogSelectFieldProps): React.JSX.Element => {
  const form = useFormContext<CreateClientFormValues>();

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <Select
            value={field.value as string}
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
                <SelectItem key={item.id} value={item[valueKey]}>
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
