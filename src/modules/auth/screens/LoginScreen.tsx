import { LogoFull } from '@/components/shared/Logo';
import { LoginForm } from '../components/LoginForm';

export const LoginScreen = (): React.JSX.Element => {
  return (
    <div>
      <LogoFull className="h-[34px] w-auto text-foreground" />
      <div className="mt-[26px] mb-[30px]">
        {/* El mockup usa display-l a peso 600 (no 700) en el h1 del login */}
        <h1 className="text-display-l font-semibold">Iniciar sesión</h1>
        <p className="mt-1.5 text-body text-muted-foreground">
          Ingrese sus credenciales para acceder al sistema.
        </p>
      </div>
      <LoginForm />
    </div>
  );
};
