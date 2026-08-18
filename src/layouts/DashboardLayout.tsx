import type React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Bell, LogOut, MessageSquare, Moon, Sun } from 'lucide-react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { ZolugMark } from '@/components/shared/ZolugMark';
import { useTheme } from '@/hooks/use-theme';
import { cn } from '@/lib/utils';
import { RAIL_MODULES, estaActivo, type RailModule } from '@/core/navigation/modules';
import { ROUTES } from '@/core/routes/paths';
import { useMe } from '@/modules/auth/hooks/useMe';
import { useLogout } from '@/modules/auth/hooks/useLogout';
import { iniciales, roleLabel } from '@/modules/auth/roles';

/**
 * Armazón del área privada, portado de zolug_moc DashboardShell. Topbar con el
 * usuario real (de /auth/me), conmutador de tema y el rail de módulos leído del
 * registry. Los módulos se dibujan en el `<main>` inset vía `Outlet`.
 */
export function DashboardLayout() {
  const { dark, toggle } = useTheme();
  const { pathname } = useLocation();
  const { data: user } = useMe();
  const logout = useLogout();

  return (
    <div className="flex h-screen flex-col">
      {/* ===== TOPBAR ===== */}
      <header className="grid h-[50px] flex-none grid-cols-[1fr_auto_1fr] items-center gap-4 pr-5">
        {/* Ancho del rail (60px) para que el isotipo caiga en el mismo eje que los iconos. */}
        <Link
          className="grid w-[60px] place-items-center justify-self-start rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background"
          title="Ir al inicio"
          to={ROUTES.dashboard}
        >
          <ZolugMark className="h-6 w-auto text-[#14121c] dark:text-foreground" />
        </Link>

        {/* breadcrumb: avatar / nombre / rol */}
        <div className="flex items-center gap-3.5 justify-self-center">
          <Avatar>
            <AvatarFallback>{iniciales(user?.fullName)}</AvatarFallback>
          </Avatar>
          <span aria-hidden="true" className="-skew-x-12 font-light text-lg text-muted-foreground/45">
            /
          </span>
          <span className="whitespace-nowrap font-medium text-sm">{user?.fullName ?? '—'}</span>
          <span aria-hidden="true" className="-skew-x-12 font-light text-lg text-muted-foreground/45">
            /
          </span>
          <span className="whitespace-nowrap font-medium text-sm text-muted-foreground">
            {roleLabel(user?.roleCode)}
          </span>
        </div>

        <div className="flex items-center gap-3.5 justify-self-end">
          <div className="flex items-center gap-2">
            <Sun
              aria-hidden="true"
              className={cn('size-4', dark ? 'text-muted-foreground' : 'text-foreground')}
            />
            <Switch aria-label="Cambiar tema claro/oscuro" checked={dark} onCheckedChange={toggle} />
            <Moon
              aria-hidden="true"
              className={cn('size-4', dark ? 'text-foreground' : 'text-muted-foreground')}
            />
          </div>

          <Separator className="h-6" orientation="vertical" />

          <div className="flex items-center gap-1">
            <Button aria-label="Notificaciones" className="relative" size="icon" variant="ghost">
              <Bell />
              <span className="absolute top-1.5 right-2 size-[7px] rounded-full border-2 border-background bg-destructive" />
            </Button>
            {/* El drawer de chat no existe todavía. Deshabilitado a propósito. */}
            <Button
              aria-label="Abrir chat"
              disabled
              size="icon"
              title="Chat — pendiente de definir"
              variant="ghost"
            >
              <MessageSquare />
            </Button>
          </div>
        </div>
      </header>

      {/* ===== BODY ===== */}
      <div className="flex min-h-0 flex-1">
        <nav aria-label="Módulos" className="flex w-[60px] flex-none flex-col items-center gap-1.5 py-3">
          {RAIL_MODULES.map((m) => (
            <IconoModulo activo={estaActivo(m.base, pathname)} key={m.slug} modulo={m} />
          ))}

          <div className="mt-auto flex flex-col items-center gap-1.5">
            <Button
              aria-label="Cerrar sesión"
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
              size="icon"
              title="Cerrar sesión"
              variant="ghost"
            >
              <LogOut />
            </Button>
          </div>
        </nav>

        {/* El borde vive solo aquí: header y rail se leen como un bloque, y el
            contenido es un panel inset con la esquina superior izquierda redondeada. */}
        <main className="min-w-0 flex-1 overflow-auto rounded-tl-xl border-border border-t border-l bg-background bg-[radial-gradient(circle,var(--hair)_1px,transparent_1px)] bg-[length:24px_24px]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

/**
 * Icono del rail. Es un enlace, no un botón con estado local: quién está activo
 * lo decide la ruta, así que recargar la página no pierde la selección.
 */
function IconoModulo({
  modulo,
  activo,
}: {
  modulo: RailModule;
  activo: boolean;
}): React.ReactElement {
  const Icon = modulo.icon;
  return (
    <Button
      aria-current={activo ? 'page' : undefined}
      aria-label={modulo.titulo}
      className={cn(
        'relative',
        activo && 'bg-brand/15 text-brand hover:bg-brand/15 hover:text-brand',
        // BARRA de opción activa — SC 1.4.1 (nivel A): el estado no puede
        // distinguirse SOLO por color. La barra es una diferencia de FORMA.
        activo &&
          "before:absolute before:-left-3 before:top-1/2 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-r-[3px] before:bg-brand before:content-['']",
      )}
      render={<Link to={modulo.base} />}
      size="icon"
      title={modulo.titulo}
      variant="ghost"
    >
      <Icon />
    </Button>
  );
}
