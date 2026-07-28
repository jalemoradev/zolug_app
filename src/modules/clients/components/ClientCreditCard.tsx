import { useFormContext, useWatch } from 'react-hook-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useGetBanks } from '@/modules/types/hooks/useTypes';
import { CatalogSelectField } from './CatalogSelectField';
import {
  formatCopPreview,
  isCreditSectionFilled,
} from '../schemas/createClient.mapper';
import {
  CREATE_CLIENT_DEFAULT_VALUES,
  type CreateClientFormValues,
} from '../schemas/createClient.schema';

export const ClientCreditCard = (): React.JSX.Element => {
  const form = useFormContext<CreateClientFormValues>();
  const creditValues = useWatch({ control: form.control, name: 'credit' });
  const isFilled = isCreditSectionFilled(creditValues);
  const capitalPreview = formatCopPreview(creditValues.capital);
  const totalPreview = formatCopPreview(creditValues.total);

  const { data: banks, isLoading: isLoadingBanks } = useGetBanks();

  return (
    <Card className="border-2 border-foreground/80">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          Crédito
          <Badge variant={isFilled ? 'default' : 'outline'}>
            {isFilled ? 'Se creará con el cliente' : 'Opcional'}
          </Badge>
        </CardTitle>
        <CardDescription>
          Si el cliente ingresa con un crédito, regístrelo aquí mismo. Al
          diligenciar cualquier campo, el número, el banco, el capital y el
          total pasan a ser obligatorios.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="credit.creditNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Número de crédito</FormLabel>
              <FormControl>
                <Input
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="Solo dígitos, puede empezar por 0"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <CatalogSelectField
          name="credit.bankCode"
          label="Banco"
          placeholder="Banco del crédito"
          items={banks}
          isLoading={isLoadingBanks}
          valueKey="code"
        />
        <FormField
          control={form.control}
          name="credit.entryDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Fecha de ingreso</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="credit.dueDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Fecha de vencimiento</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="credit.branch"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Sucursal</FormLabel>
              <FormControl>
                <Input placeholder="Sucursal de origen" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="credit.dependency"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Dependencia</FormLabel>
              <FormControl>
                <Input placeholder="Dependencia interna" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="credit.capital"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Capital (COP)</FormLabel>
              <FormControl>
                <Input
                  inputMode="decimal"
                  placeholder="5000000"
                  {...field}
                />
              </FormControl>
              {capitalPreview && (
                <FormDescription>{capitalPreview}</FormDescription>
              )}
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="credit.total"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Total (COP)</FormLabel>
              <FormControl>
                <Input
                  inputMode="decimal"
                  placeholder="6250000.50"
                  {...field}
                />
              </FormControl>
              {totalPreview && <FormDescription>{totalPreview}</FormDescription>}
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
      {isFilled && (
        <CardFooter>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() =>
              form.setValue('credit', CREATE_CLIENT_DEFAULT_VALUES.credit)
            }
          >
            Limpiar sección de crédito
          </Button>
        </CardFooter>
      )}
    </Card>
  );
};
