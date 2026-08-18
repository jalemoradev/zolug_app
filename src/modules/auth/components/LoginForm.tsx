import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Lock, User } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { useLogin } from '@/modules/auth/hooks/useLogin';
import { BotonPrimario, CAMPO, CAMPO_INPUT } from '@/modules/auth/components/auth-parts';

const schema = z.object({
  username: z.string().min(1, 'Escriba su usuario.'),
  password: z.string().min(1, 'Escriba su contraseña.'),
});

type FormValues = z.infer<typeof schema>;

/**
 * Formulario de inicio de sesión. Visual portado de zolug_moc (campos con icono,
 * ojo para mostrar/ocultar, botón claro), pero cableado al API real vía `useLogin`
 * — no al envío simulado del mockup.
 */
export function LoginForm() {
  const login = useLogin();
  const [visible, setVisible] = useState(false);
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
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <Field className="mb-[18px] w-full gap-2">
        <FieldLabel className="font-medium text-base" htmlFor="username">
          Usuario
        </FieldLabel>
        <InputGroup className={CAMPO}>
          <InputGroupAddon className="ps-[13px] text-muted-foreground">
            <User className="size-[18px]" />
          </InputGroupAddon>
          <InputGroupInput
            autoComplete="username"
            autoFocus
            className={CAMPO_INPUT}
            id="username"
            placeholder="su.usuario"
            {...register('username')}
          />
        </InputGroup>
        {errors.username ? <FieldError match>{errors.username.message}</FieldError> : null}
      </Field>

      <Field className="mb-[18px] w-full gap-2">
        <FieldLabel className="font-medium text-base" htmlFor="password">
          Contraseña
        </FieldLabel>
        <InputGroup className={CAMPO}>
          <InputGroupAddon className="ps-[13px] text-muted-foreground">
            <Lock className="size-[18px]" />
          </InputGroupAddon>
          <InputGroupInput
            autoComplete="current-password"
            className={CAMPO_INPUT}
            id="password"
            placeholder="••••••••"
            type={visible ? 'text' : 'password'}
            {...register('password')}
          />
          <InputGroupAddon align="inline-end">
            <Button
              aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              className="size-[34px] rounded-lg text-muted-foreground hover:text-foreground sm:size-[34px]"
              onClick={() => setVisible((v) => !v)}
              size="icon"
              type="button"
              variant="ghost"
            >
              {visible ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
            </Button>
          </InputGroupAddon>
        </InputGroup>
        {errors.password ? <FieldError match>{errors.password.message}</FieldError> : null}
      </Field>

      {login.isError ? (
        <div className="-mt-1.5 mb-3 text-base text-destructive-foreground" role="alert">
          Usuario o contraseña incorrectos.
        </div>
      ) : null}

      <BotonPrimario cargando={login.isPending} type="submit">
        {login.isPending ? 'Entrando…' : 'Iniciar sesión'}
      </BotonPrimario>
    </form>
  );
}
