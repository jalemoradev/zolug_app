import { Loader2 } from 'lucide-react';

export const FullScreenLoader = (): React.JSX.Element => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen w-full items-center justify-center bg-background"
    >
      <Loader2 className="size-8 animate-spin text-muted-foreground" />
      <span className="sr-only">Cargando...</span>
    </div>
  );
};
