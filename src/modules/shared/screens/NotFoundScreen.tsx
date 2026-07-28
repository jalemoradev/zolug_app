import { Link } from 'react-router';
import { ROUTES } from '@/core/routes/paths';
import { Button } from '@/components/ui/button';

export const NotFoundScreen = (): React.JSX.Element => {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-6xl font-bold text-muted-foreground">404</p>
      <h1 className="text-2xl font-semibold">Pagina no encontrada</h1>
      <p className="text-muted-foreground">
        La ruta que buscas no existe o fue movida.
      </p>
      <Button asChild>
        <Link to={ROUTES.DASHBOARD}>Volver al inicio</Link>
      </Button>
    </main>
  );
};
