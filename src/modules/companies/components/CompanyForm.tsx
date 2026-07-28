import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type {
  Company,
  CreateCompanyPayload,
} from '../types/companies.types';

// Mismas reglas que CreateCompanyDto del backend (es UX; el backend revalida).
const companyFormSchema = z.object({
  nit: z
    .string()
    .trim()
    .regex(/^\d{9,10}(-\d)?$/, {
      message:
        'El NIT debe tener 9 o 10 dígitos, con dígito de verificación opcional',
    }),
  name: z
    .string()
    .trim()
    .min(1, { message: 'La razón social es requerida' })
    .max(255, { message: 'Máximo 255 caracteres' }),
  tradeName: z.string().trim().max(255, { message: 'Máximo 255 caracteres' }),
  slogan: z.string().trim().max(255, { message: 'Máximo 255 caracteres' }),
  logoUrl: z
    .string()
    .trim()
    .url({ message: 'La URL del logo no es válida' })
    .or(z.literal('')),
  address: z.string().trim(),
  phone: z
    .string()
    .trim()
    .regex(/^\d{7,10}$/, {
      message: 'El teléfono debe tener entre 7 y 10 dígitos',
    })
    .or(z.literal('')),
  email: z.string().trim().email({ message: 'El email no es válido' }).or(z.literal('')),
  website: z
    .string()
    .trim()
    .url({ message: 'El sitio web no es válido' })
    .or(z.literal('')),
});

type CompanyFormValues = z.infer<typeof companyFormSchema>;

// El backend espera que los opcionales vacios NO viajen (validadores @IsUrl,
// @Matches fallan con ''), asi que '' se convierte en undefined.
const toPayload = (values: CompanyFormValues): CreateCompanyPayload => ({
  nit: values.nit,
  name: values.name,
  tradeName: values.tradeName || undefined,
  slogan: values.slogan || undefined,
  logoUrl: values.logoUrl || undefined,
  address: values.address || undefined,
  phone: values.phone || undefined,
  email: values.email || undefined,
  website: values.website || undefined,
});

const toFormValues = (company: Company | null): CompanyFormValues => ({
  nit: company?.nit ?? '',
  name: company?.name ?? '',
  tradeName: company?.tradeName ?? '',
  slogan: company?.slogan ?? '',
  logoUrl: company?.logoUrl ?? '',
  address: company?.address ?? '',
  phone: company?.phone ?? '',
  email: company?.email ?? '',
  website: company?.website ?? '',
});

interface CompanyFormProps {
  company: Company | null;
  isPending: boolean;
  submitLabel: string;
  onSubmit: (payload: CreateCompanyPayload) => void;
}

export const CompanyForm = ({
  company,
  isPending,
  submitLabel,
  onSubmit,
}: CompanyFormProps): React.JSX.Element => {
  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues: toFormValues(company),
  });

  const handleSubmit = form.handleSubmit((values) =>
    onSubmit(toPayload(values))
  );

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="nit"
            render={({ field }) => (
              <FormItem>
                <FormLabel>NIT *</FormLabel>
                <FormControl>
                  <Input placeholder="900123456-7" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Teléfono</FormLabel>
                <FormControl>
                  <Input placeholder="3001234567" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Razón social *</FormLabel>
              <FormControl>
                <Input placeholder="Zolug Cobranzas S.A.S." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="tradeName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre comercial</FormLabel>
                <FormControl>
                  <Input placeholder="Zolug" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="slogan"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Eslogan</FormLabel>
                <FormControl>
                  <Input placeholder="Recuperamos su cartera" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Dirección</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Calle 10 # 20-30, Pereira"
                  rows={2}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Correo electrónico</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="contacto@zolug.com"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="website"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sitio web</FormLabel>
                <FormControl>
                  <Input placeholder="https://zolug.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="logoUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>URL del logo</FormLabel>
                <FormControl>
                  <Input
                    placeholder="https://cdn.zolug.com/logo.png"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
          {submitLabel}
        </Button>
      </form>
    </Form>
  );
};
