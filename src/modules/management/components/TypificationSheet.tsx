import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  TYPIFICATION_OPTIONS,
  type EndCallPayload,
} from '../types/management.types';

const SUB_STATUS_MAX_LENGTH = 60;

interface TypificationSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isSaving: boolean;
  onSave: (payload: EndCallPayload) => void;
}

/**
 * Panel de tipificación al terminar la llamada (§2.3 #4): Sheet inferior, NO
 * modal bloqueante — cerrar el panel deja la llamada corriendo, sin estados
 * huérfanos. Status obligatorio + subStatus opcional.
 */
export const TypificationSheet = ({
  open,
  onOpenChange,
  isSaving,
  onSave,
}: TypificationSheetProps): React.JSX.Element => {
  const [status, setStatus] = useState('');
  const [subStatus, setSubStatus] = useState('');

  // Cada llamada se tipifica desde cero: limpiar al abrir.
  useEffect(() => {
    if (open) {
      setStatus('');
      setSubStatus('');
    }
  }, [open]);

  const handleSave = (): void => {
    if (!status) return;
    const trimmedSubStatus = subStatus.trim();
    onSave({
      status,
      ...(trimmedSubStatus ? { subStatus: trimmedSubStatus } : {}),
    });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto w-full max-w-2xl">
        <SheetHeader>
          <SheetTitle>Tipificar la llamada</SheetTitle>
          <SheetDescription>
            Registra el resultado para terminar la llamada. Si cierras este
            panel, la llamada sigue en curso.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4 px-4 pb-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="typification-status-select">Resultado *</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger
                  id="typification-status-select"
                  className="w-full"
                >
                  <SelectValue placeholder="Seleccione el resultado" />
                </SelectTrigger>
                <SelectContent>
                  {TYPIFICATION_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="typification-sub-status-input">
                Detalle (opcional)
              </Label>
              <Input
                id="typification-sub-status-input"
                value={subStatus}
                onChange={(event) => setSubStatus(event.target.value)}
                maxLength={SUB_STATUS_MAX_LENGTH}
                placeholder="Ej: paga esta semana"
              />
            </div>
          </div>

          <Button
            className="h-12 w-full text-base font-bold"
            onClick={handleSave}
            disabled={!status || isSaving}
          >
            {isSaving ? (
              <Loader2
                aria-hidden="true"
                className="size-5 animate-spin motion-reduce:animate-none"
              />
            ) : null}
            Guardar y terminar
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};
