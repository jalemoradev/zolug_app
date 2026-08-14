import { Outlet } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMe } from '@/modules/auth/hooks/useMe';
import { useLogout } from '@/modules/auth/hooks/useLogout';

/** Shell del área privada: cabecera de 60px con el usuario y salir, + contenido. */
export function DashboardLayout() {
  const { data: user } = useMe();
  const logout = useLogout();

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="flex h-[60px] flex-none items-center justify-between border-border border-b px-5">
        <span className="font-semibold text-lg tracking-tight">ZOLUG</span>
        <div className="flex items-center gap-3">
          {user ? (
            <span className="text-muted-foreground text-sm">
              {user.fullName} · {user.roleCode}
            </span>
          ) : null}
          <Button
            aria-label="Salir"
            onClick={() => logout.mutate()}
            size="icon"
            title="Salir"
            variant="outline"
          >
            <LogOut />
          </Button>
        </div>
      </header>
      <main className="min-h-0 flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
