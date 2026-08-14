import { Spinner } from '@/components/ui/spinner';

/** Loader a pantalla completa mientras se resuelve la sesión. */
export function FullScreenLoader() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-background">
      <Spinner className="size-6 text-muted-foreground" />
    </div>
  );
}
