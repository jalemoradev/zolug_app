import { Outlet } from 'react-router-dom';

/** Layout de las pantallas públicas (login): contenido centrado. */
export function AuthLayout() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4">
      <Outlet />
    </div>
  );
}
