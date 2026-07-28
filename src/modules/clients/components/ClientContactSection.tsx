import { Plus } from 'lucide-react';
import { useFieldArray, useFormContext } from 'react-hook-form';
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
import { Separator } from '@/components/ui/separator';
import { ArrayItemShell } from './ArrayItemShell';
import { SectionAccordionItem } from './SectionAccordionItem';
import {
  EMPTY_EMAIL_ROW,
  EMPTY_PHONE_ROW,
  type CreateClientFormValues,
} from '../schemas/createClient.schema';

export const ClientContactSection = (): React.JSX.Element => {
  const form = useFormContext<CreateClientFormValues>();
  const emails = useFieldArray({ control: form.control, name: 'emails' });
  const phones = useFieldArray({ control: form.control, name: 'phones' });

  const totalContacts = emails.fields.length + phones.fields.length;

  return (
    <SectionAccordionItem
      value="contact"
      title="Contacto"
      badgeLabel={totalContacts > 0 ? String(totalContacts) : undefined}
    >
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground">Correos</h3>
        {emails.fields.map((row, index) => (
          <ArrayItemShell
            key={row.id}
            title={`Correo ${index + 1}`}
            onRemove={() => emails.remove(index)}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name={`emails.${index}.email`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Correo electrónico</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="cliente@dominio.com"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`emails.${index}.description`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción</FormLabel>
                    <FormControl>
                      <Input placeholder="Personal, laboral..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`emails.${index}.isPrimary`}
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center gap-2 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <FormLabel className="font-normal">
                      Correo principal
                    </FormLabel>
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
          onClick={() => emails.append(EMPTY_EMAIL_ROW)}
        >
          <Plus className="size-4" />
          Agregar correo
        </Button>
      </div>

      <Separator />

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground">
          Teléfonos
        </h3>
        {phones.fields.map((row, index) => (
          <ArrayItemShell
            key={row.id}
            title={`Teléfono ${index + 1}`}
            onRemove={() => phones.remove(index)}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name={`phones.${index}.phoneNumber`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número de teléfono</FormLabel>
                    <FormControl>
                      <Input
                        inputMode="numeric"
                        placeholder="Entre 7 y 10 dígitos"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`phones.${index}.description`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción</FormLabel>
                    <FormControl>
                      <Input placeholder="Celular, casa, trabajo..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`phones.${index}.isPrimary`}
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center gap-2 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <FormLabel className="font-normal">
                      Teléfono principal
                    </FormLabel>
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
          onClick={() => phones.append(EMPTY_PHONE_ROW)}
        >
          <Plus className="size-4" />
          Agregar teléfono
        </Button>
      </div>
    </SectionAccordionItem>
  );
};
