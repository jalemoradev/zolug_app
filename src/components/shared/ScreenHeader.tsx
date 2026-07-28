import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router';
import { cn } from '@/lib/utils';

interface ScreenHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  showBack?: boolean;
  onBack?: () => void;
  className?: string;
}

// Cabecera de pantalla 80px, fiel al .screen-head del mockup (clients.html):
// sticky, fondo de página, esquina sup-izq 18px (empata con el panel de contenido),
// separador inferior --border. Izq: Volver 40×40 + hairline vertical + título
// (display-l bold) + descripción (label, tabular). Der: acciones.
export const ScreenHeader = ({
  title,
  description,
  actions,
  showBack = true,
  onBack,
  className,
}: ScreenHeaderProps): React.JSX.Element => {
  const navigate = useNavigate();

  return (
    <header
      className={cn(
        'sticky top-0 z-[5] flex min-h-20 items-center justify-between gap-4 rounded-tl-[18px] border-b bg-background px-8 py-4',
        'max-md:flex-wrap max-md:items-start max-sm:px-5',
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-4">
        {showBack && (
          <>
            <button
              type="button"
              aria-label="Volver"
              title="Volver"
              onClick={() => (onBack ? onBack() : navigate(-1))}
              className="grid size-10 flex-none place-items-center rounded-[10px] border bg-surface text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground"
            >
              <ArrowLeft className="size-[18px]" />
            </button>
            <span aria-hidden className="h-[34px] w-px flex-none bg-border" />
          </>
        )}
        <div className="min-w-0">
          <h1 className="truncate text-display-l">{title}</h1>
          {description && (
            <p className="mt-[3px] truncate text-label normal-case tracking-normal text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>

      {actions && (
        <div className="flex flex-none items-center gap-2.5 max-md:w-full">
          {actions}
        </div>
      )}
    </header>
  );
};
