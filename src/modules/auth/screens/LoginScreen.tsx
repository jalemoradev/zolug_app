import { LoginForm } from '@/modules/auth/components/LoginForm';

export function LoginScreen() {
  return (
    <div className="w-full max-w-sm">
      <div className="mb-6 text-center">
        <h1 className="font-semibold text-2xl tracking-tight">ZOLUG</h1>
        <p className="mt-1 text-muted-foreground text-sm">Inicie sesión para continuar</p>
      </div>
      <LoginForm />
    </div>
  );
}
