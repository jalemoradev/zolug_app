import { useFormContext } from 'react-hook-form';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { CreateClientFormValues } from '../schemas/createClient.schema';

const DOCUMENT_TYPE_OPTIONS = [
  { value: 'CC', label: 'CC — Cédula de ciudadanía' },
  { value: 'CE', label: 'CE — Cédula de extranjería' },
  { value: 'PA', label: 'PA — Pasaporte' },
] as const;

interface ClientBasicsCardProps {
  /** true cuando el cliente ya se creó y solo falta reintentar el crédito. */
  isClientAlreadyCreated: boolean;
}

export const ClientBasicsCard = ({
  isClientAlreadyCreated,
}: ClientBasicsCardProps): React.JSX.Element => {
  const form = useFormContext<CreateClientFormValues>();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          Datos del cliente
          {isClientAlreadyCreated ? (
            <Badge>Cliente ya creado</Badge>
          ) : (
            <Badge variant="outline">Obligatorio</Badge>
          )}
        </CardTitle>
        <CardDescription>
          {isClientAlreadyCreated
            ? 'Estos datos ya se guardaron y no se volverán a enviar.'
            : 'Lo único indispensable para registrar al cliente.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="documentType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de documento</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Tipo de documento" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {DOCUMENT_TYPE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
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
          name="documentNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Número de documento</FormLabel>
              <FormControl>
                <Input
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="Entre 5 y 15 dígitos"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel>Nombre completo</FormLabel>
              <FormControl>
                <Input
                  autoComplete="off"
                  placeholder="Nombres y apellidos como figuran en el documento"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  );
};
