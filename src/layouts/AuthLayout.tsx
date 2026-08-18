import { Outlet } from 'react-router-dom';

/**
 * Layout de las pantallas públicas (login). Es un passthrough a pantalla
 * completa: el propio `LoginScreen` dibuja el split (rail + formulario + marca)
 * y fuerza el tema oscuro mientras está montado.
 */
export function AuthLayout() {
  return <Outlet />;
}
