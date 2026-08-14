import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useLogin } from '@/modules/auth/hooks/useLogin';

const schema = z.object({
  username: z.string().min(1, 'Escriba su usuario.'),
  password: z.string().min(1, 'Escriba su contraseña.'),
});

type FormValues = z.infer<typeof schema>;

export function LoginForm() {
  const login = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { username: '', password: '' },
  });

  const onSubmit = (values: FormValues) => login.mutate(values);

  return (
    <form className="grid gap-4" noValidate onSubmit={handleSubmit(onSubmit)}>
      <Field>
        <FieldLabel htmlFor="username">Usuario</FieldLabel>
        <Input
          id="username"
          autoComplete="username"
          autoFocus
          {...register('username')}
        />
        {errors.username ? <FieldError match>{errors.username.message}</FieldError> : null}
      </Field>

      <Field>
        <FieldLabel htmlFor="password">Contraseña</FieldLabel>
        <Input id="password" type="password" autoComplete="current-password" {...register('password')} />
        {errors.password ? <FieldError match>{errors.password.message}</FieldError> : null}
      </Field>

      {login.isError ? (
        <p className="text-destructive text-sm" role="alert">
          Usuario o contraseña incorrectos.
        </p>
      ) : null}

      <Button type="submit" disabled={login.isPending}>
        {login.isPending ? 'Ingresando…' : 'Ingresar'}
      </Button>
    </form>
  );
}
