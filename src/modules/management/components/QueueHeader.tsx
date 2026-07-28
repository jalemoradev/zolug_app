import { ArrowRight, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface QueueHeaderProps {
  /** Posición 1-based del crédito actual. */
  position: number;
  total: number;
  elapsedLabel: string;
  isCallActive: boolean;
  onNext: () => void;
  isNextDisabled?: boolean;
}

/**
 * Barra sticky superior: indicador "crédito N de M" a la izquierda, el
 * cronómetro en el CENTRO absoluto (plan 04 §3.3 — visible siempre, incluso
 * con el drawer abierto) y "Siguiente ➜" a la derecha. Los -m-6/px-6
 * compensan el padding del main del DashboardLayout.
 */
export const QueueHeader = ({
  position,
  total,
  elapsedLabel,
  isCallActive,
  onNext,
  isNextDisabled = false,
}: QueueHeaderProps): React.JSX.Element => (
  <div className="sticky top-0 z-10 -mx-6 -mt-6 border-b bg-background px-6 py-3">
    <div className="relative flex items-center justify-between gap-3">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Gestión
        </p>
        <p className="text-sm font-bold tabular-nums tracking-tight sm:text-base">
          Crédito {position} de {total}
        </p>
      </div>

      {/* aria-live off: no anunciar cada segundo del cronómetro (§2.5). */}
      <span
        aria-live="off"
        aria-label="Duración de la llamada en curso"
        className={cn(
          'absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-md border bg-background px-3 py-2 font-mono text-xl font-bold tabular-nums sm:px-4 sm:text-2xl',
          isCallActive
            ? 'border-foreground'
            : 'border-dashed text-muted-foreground'
        )}
      >
        <Timer aria-hidden="true" className="size-5" />
        {elapsedLabel}
      </span>

      <Button
        variant="outline"
        className="h-12 px-3 text-sm font-semibold sm:px-5 sm:text-base"
        onClick={onNext}
        disabled={isNextDisabled}
        title="Siguiente crédito (Alt+N)"
      >
        Siguiente
        <ArrowRight aria-hidden="true" className="size-5" />
      </Button>
    </div>
  </div>
);
