import { useMe } from '@/modules/auth/hooks/useMe';

/** Pantalla de inicio del área privada (andamiaje). */
export function DashboardScreen() {
  const { data: user } = useMe();
  return (
    <div className="p-6">
      <h1 className="font-semibold text-xl tracking-tight">
        Bienvenido{user ? `, ${user.fullName}` : ''}
      </h1>
      <p className="mt-1 text-muted-foreground text-sm">
        Andamiaje de ZOLUG. Los módulos (clientes, créditos, gestiones…) se irán agregando aquí.
      </p>
    </div>
  );
}
