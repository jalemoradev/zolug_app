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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import type { UserType } from '@/modules/auth/types/auth.types';
import { useCreateUser } from '../hooks/useUsers';
import { ROLE_LABELS, type CreateUserPayload } from '../types/users.types';

const USER_TYPE_VALUES = Object.keys(ROLE_LABELS) as [UserType, ...UserType[]];

// Mismas reglas que CreateUserDto del backend (es UX; el backend revalida).
const createUserSchema = z.object({
  userType: z.enum(USER_TYPE_VALUES, { message: 'Seleccione un rol' }),
  fullName: z
    .string()
    .trim()
    .min(1, { message: 'El nombre completo es requerido' })
    .max(255, { message: 'Máximo 255 caracteres' }),
  username: z
    .string()
    .trim()
    .min(1, { message: 'El nombre de usuario es requerido' })
    .max(255, { message: 'Máximo 255 caracteres' }),
  email: z.string().trim().email({ message: 'El email no es válido' }),
  password: z
    .string()
    .min(8, { message: 'La contraseña debe tener al menos 8 caracteres' }),
  documentType: z.enum(['CC', 'CE', 'PA']).or(z.literal('')),
  documentNumber: z
    .string()
    .trim()
    .regex(/^\d{5,15}$/, {
      message: 'El número de documento debe tener entre 5 y 15 dígitos',
    })
    .or(z.literal('')),
  phone: z
    .string()
    .trim()
    .regex(/^\d{7,10}$/, {
      message: 'El teléfono debe tener entre 7 y 10 dígitos',
    })
    .or(z.literal('')),
  gender: z.enum(['MALE', 'FEMALE']).or(z.literal('')),
});

type CreateUserFormValues = z.infer<typeof createUserSchema>;

const toPayload = (values: CreateUserFormValues): CreateUserPayload => ({
  username: values.username,
  email: values.email,
  fullName: values.fullName,
  password: values.password,
  userType: values.userType,
  documentType: values.documentType || undefined,
  documentNumber: values.documentNumber || undefined,
  phone: values.phone || undefined,
  gender: values.gender || undefined,
});

interface CreateUserSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Roles que el usuario logueado puede crear (USER_CREATION_MATRIX).
  allowedRoles: readonly UserType[];
}

export const CreateUserSheet = ({
  open,
  onOpenChange,
  allowedRoles,
}: CreateUserSheetProps): React.JSX.Element => {
  const { mutate: createUser, isPending } = useCreateUser();

  const form = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      // Si solo puede crear UN rol (SUPER, COORDINATOR), viene preseleccionado.
      userType: allowedRoles.length === 1 ? allowedRoles[0] : undefined,
      fullName: '',
      username: '',
      email: '',
      password: '',
      documentType: '',
      documentNumber: '',
      phone: '',
      gender: '',
    },
  });

  const handleSubmit = form.handleSubmit((values) => {
    createUser(toPayload(values), {
      onSuccess: () => {
        form.reset();
        onOpenChange(false);
      },
    });
  });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Crear usuario</SheetTitle>
          <SheetDescription>
            El nuevo usuario podrá iniciar sesión con el usuario y la
            contraseña que defina aquí.
          </SheetDescription>
        </SheetHeader>
        <div className="px-4 pb-6">
          <Form {...form}>
            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField
                control={form.control}
                name="userType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rol *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value ?? ''}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Seleccione un rol" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {allowedRoles.map((role) => (
                          <SelectItem key={role} value={role}>
                            {ROLE_LABELS[role]}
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
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre completo *</FormLabel>
                    <FormControl>
                      <Input placeholder="Juan Pérez" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Usuario *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="jperez"
                          autoComplete="off"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contraseña *</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Mínimo 8 caracteres"
                          autoComplete="new-password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Correo electrónico *</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="jperez@zolug.com"
                        autoComplete="off"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Separator />
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Datos personales (opcional)
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="documentType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de documento</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Seleccione" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="CC">Cédula de ciudadanía</SelectItem>
                          <SelectItem value="CE">Cédula de extranjería</SelectItem>
                          <SelectItem value="PA">Pasaporte</SelectItem>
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
                        <Input placeholder="1088123456" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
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
                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Género</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Seleccione" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="MALE">Masculino</SelectItem>
                          <SelectItem value="FEMALE">Femenino</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                Crear usuario
              </Button>
            </form>
          </Form>
        </div>
      </SheetContent>
    </Sheet>
  );
};
