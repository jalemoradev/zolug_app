import { Loader2, Phone, PhoneOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CallControlsProps {
  isCallActive: boolean;
  isBusy: boolean;
  onStart: () => void;
  onEnd: () => void;
}

/**
 * Botón único que muta según el estado de la llamada (§2.2): INICIAR LLAMADA
 * ⇄ TERMINAR LLAMADA. Target ≥48px (h-14), texto + icono, atajo Alt+L.
 */
export const CallControls = ({
  isCallActive,
  isBusy,
  onStart,
  onEnd,
}: CallControlsProps): React.JSX.Element => (
  <div>
    {isCallActive ? (
      <Button
        variant="outline"
        className="h-14 w-full max-w-md border-2 border-foreground text-lg font-bold tracking-wide"
        onClick={onEnd}
        disabled={isBusy}
        title="Terminar la llamada (Alt+L)"
      >
        {isBusy ? (
          <Loader2
            aria-hidden="true"
            className="size-6 animate-spin motion-reduce:animate-none"
          />
        ) : (
          <PhoneOff aria-hidden="true" className="size-6" />
        )}
        TERMINAR LLAMADA
      </Button>
    ) : (
      <Button
        className="h-14 w-full max-w-md text-lg font-bold tracking-wide"
        onClick={onStart}
        disabled={isBusy}
        title="Iniciar la llamada (Alt+L)"
      >
        {isBusy ? (
          <Loader2
            aria-hidden="true"
            className="size-6 animate-spin motion-reduce:animate-none"
          />
        ) : (
          <Phone aria-hidden="true" className="size-6" />
        )}
        INICIAR LLAMADA
      </Button>
    )}
  </div>
);
