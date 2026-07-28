import { NavLink, Outlet } from 'react-router';
import {
  Banknote,
  Building2,
  Contact,
  LogOut,
  PhoneCall,
  Users,
} from 'lucide-react';
import { useMe } from '@/modules/auth/hooks/useMe';
import { useLogout } from '@/modules/auth/hooks/useLogout';
import { ROUTES } from '@/core/routes/paths';
import { LogoMark } from '@/components/shared/Logo';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { cn } from '@/lib/utils';
import { ROLE_LABELS } from '@/modules/users/types/users.types';
import type { UserType } from '@/modules/auth/types/auth.types';

// Cada item declara quien puede verlo. Esto es UX: la autorizacion real
// la hace el backend en cada endpoint (ver CLAUDE.md, seccion seguridad).
const NAV_ITEMS = [
  {
    to: ROUTES.COMPANY,
    label: 'Empresa',
    icon: Building2,
    roles: ['SUPER'] as readonly UserType[],
  },
  {
    to: ROUTES.USERS,
    label: 'Usuarios',
    icon: Users,
    roles: ['SUPER', 'ADMINISTRATOR', 'COORDINATOR'] as readonly UserType[],
  },
  {
    to: ROUTES.CLIENTS,
    label: 'Clientes',
    icon: Contact,
    roles: ['SUPER', 'ADMINISTRATOR', 'COORDINATOR'] as readonly UserType[],
  },
  {
    to: ROUTES.CREDITS,
    label: 'Créditos',
    icon: Banknote,
    roles: [
      'SUPER',
      'ADMINISTRATOR',
      'COORDINATOR',
      'ADVISOR',
    ] as readonly UserType[],
  },
  {
    to: ROUTES.MANAGEMENT,
    label: 'Gestión',
    icon: PhoneCall,
    roles: [
      'ADVISOR',
      'COORDINATOR',
      'ADMINISTRATOR',
      'SUPER',
    ] as readonly UserType[],
  },
] as const;

const getInitials = (fullName: string): string =>
  fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

export const DashboardLayout = (): React.JSX.Element => {
  const { data: currentUser } = useMe();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  const visibleNavItems = NAV_ITEMS.filter(
    (item) => currentUser && item.roles.includes(currentUser.userType)
  );

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      {/* ===== TOPBAR (50px) ===== */}
      <header className="grid h-[50px] flex-none grid-cols-[1fr_auto_1fr] items-center gap-4 px-5">
        <div className="justify-self-start">
          <div className="flex items-center gap-2.5">
            <LogoMark className="h-6 w-auto text-logo" />
            <span className="text-subheading tracking-[0.2em]">ZOLUG</span>
          </div>
        </div>

        <div className="justify-self-center">
          {currentUser && (
            <div className="flex items-center gap-3">
              <span className="grid size-[34px] flex-none place-items-center rounded-full bg-elevated text-label">
                {getInitials(currentUser.fullName)}
              </span>
              <span
                aria-hidden
                className="skew-x-[-12deg] text-subheading font-light text-muted-foreground/45 max-sm:hidden"
              >
                /
              </span>
              <span className="text-body font-medium text-muted-foreground max-sm:hidden">
                {ROLE_LABELS[currentUser.userType]}
              </span>
              <span
                aria-hidden
                className="skew-x-[-12deg] text-subheading font-light text-muted-foreground/45 max-sm:hidden"
              >
                /
              </span>
              <span className="truncate text-body font-medium">
                {currentUser.fullName}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3.5 justify-self-end">
          <ThemeToggle />
        </div>
      </header>

      {/* ===== BODY ===== */}
      <div className="flex min-h-0 flex-1">
        {/* rail — opciones icono-only. El borde vive solo en .content. */}
        <nav
          aria-label="Opciones"
          className="flex w-[60px] flex-none flex-col items-center gap-1.5 py-3"
        >
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              aria-label={item.label}
              title={item.label}
              className={({ isActive }) =>
                cn(
                  'relative grid size-11 place-items-center rounded-xl text-muted-foreground transition-colors',
                  isActive
                    ? 'bg-[color-mix(in_srgb,var(--brand)_15%,transparent)] text-brand'
                    : 'hover:bg-accent hover:text-foreground'
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden
                      className="absolute -left-2 top-1/2 h-[22px] w-[3px] -translate-y-1/2 rounded-r bg-brand"
                    />
                  )}
                  <item.icon className="size-[22px]" />
                </>
              )}
            </NavLink>
          ))}

          <button
            type="button"
            onClick={() => logout()}
            disabled={isLoggingOut}
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
            className="mt-auto grid size-11 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
          >
            <LogOut className="size-[22px]" />
          </button>
        </nav>

        {/* contenido — panel inset: borde sup + izq, esquina redondeada, patrón de puntos. */}
        <main className="min-w-0 flex-1 overflow-auto rounded-tl-[18px] border-l border-t bg-dots">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
