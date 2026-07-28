import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLocation, useNavigate } from 'react-router';
import { Eye, EyeOff, Loader2, LockKeyhole, User } from 'lucide-react';
import { toast } from 'sonner';
import { useLogin } from '../hooks/useLogin';
import { ROUTES } from '@/core/routes/paths';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const loginSchema = z.object({
  username: z.string().min(1, 'El usuario es obligatorio'),
  password: z.string().min(1, 'La contrasena es obligatoria'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

interface LocationState {
  from?: string;
}

export const LoginForm = (): React.JSX.Element => {
  const navigate = useNavigate();
  const location = useLocation();
  const { mutate: login, isPending } = useLogin();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const onSubmit = (values: LoginFormValues): void => {
    login(values, {
      onSuccess: () => {
        const state = location.state as LocationState | null;
        navigate(state?.from ?? ROUTES.DASHBOARD, { replace: true });
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-[18px]" noValidate>
      <div>
        <Label htmlFor="username" className="mb-2 text-body font-medium">
          Usuario
        </Label>
        <div className="relative">
          <User className="pointer-events-none absolute left-[13px] top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
          <Input
            id="username"
            type="text"
            autoComplete="username"
            placeholder="su.usuario"
            aria-invalid={Boolean(errors.username)}
            className="h-[46px] rounded-[10px] bg-elevated pl-10 text-body"
            {...register('username')}
          />
        </div>
        {errors.username && (
          <p className="mt-1.5 text-body text-destructive">
            {errors.username.message}
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="password" className="mb-2 text-body font-medium">
          Contraseña
        </Label>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute left-[13px] top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••"
            aria-invalid={Boolean(errors.password)}
            className="h-[46px] rounded-[10px] bg-elevated px-10 text-body"
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            aria-label={
              showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
            }
            className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground"
          >
            {showPassword ? (
              <EyeOff className="size-[18px]" />
            ) : (
              <Eye className="size-[18px]" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="mt-1.5 text-body text-destructive">
            {errors.password.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="mt-1.5 h-[46px] w-full rounded-[10px] bg-[#ededf0] text-body font-semibold text-[#111014] hover:bg-[#ededf0] hover:brightness-105"
      >
        {isPending && <Loader2 className="size-4 animate-spin" />}
        Iniciar sesión
      </Button>

      <div className="text-center !mt-[18px]">
        <button
          type="button"
          onClick={() => toast.info('Recuperación de contraseña disponible próximamente')}
          className="text-body text-muted-foreground transition-colors hover:text-foreground"
        >
          ¿Olvidó su contraseña?
        </button>
      </div>
    </form>
  );
};
